import { afterEach, describe, expect, test, vi } from "vitest";
import { makeT } from "../../testUtils";
import { api } from "../_generated/api";
import { habitDay, habitWeek } from "../habitDates";

const timeZone = "America/Argentina/Buenos_Aires";
const habits = api.functions.habits;

async function setup() {
  const t = makeT();
  const owner = await t.run((ctx) => ctx.db.insert("users", {}));
  const stranger = await t.run((ctx) => ctx.db.insert("users", {}));
  const user = t.withIdentity({ subject: owner });
  const other = t.withIdentity({ subject: stranger });
  const goalId = await user.mutation(api.functions.goals.create, { title: "Recuperar mis mañanas" });
  return { t, user, other, goalId };
}

afterEach(() => vi.useRealTimers());

describe("habit calendar", () => {
  test("uses the local date and a Monday start across DST and year boundaries", () => {
    expect(habitDay(Date.parse("2026-12-21T01:00:00Z"), timeZone)).toBe("2026-12-20");
    expect(habitWeek("2026-01-01")).toBe("2025-12-29");
    expect(habitWeek("2026-03-08")).toBe("2026-03-02");
    expect(habitWeek("2026-03-09")).toBe("2026-03-09");
  });
});

describe("goal habits", () => {
  test("records once per day, keeps unlogged days out and saves a single linked note", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-19T16:00:00Z"));
    const { user, goalId } = await setup();
    await user.mutation(habits.create, { goalId, name: "  No abrir redes antes del desayuno  " });
    await expect(user.mutation(habits.create, { goalId, name: "Otro" })).rejects.toThrow();
    expect(await user.query(api.functions.goals.get, { goalId })).toMatchObject({ habit: "No abrir redes antes del desayuno" });
    const mark = (today: string, done: boolean) => user.mutation(habits.recordToday, { goalId, timeZone, today, done });
    await mark("2026-12-19", false);
    await mark("2026-12-19", true);
    expect(await user.query(habits.overview, { goalId, today: "2026-12-19" })).toMatchObject({
      today: true, current: { done: 1, total: 1 }, review: null,
    });
    vi.setSystemTime(new Date("2026-12-20T16:00:00Z"));
    await mark("2026-12-20", false);
    vi.setSystemTime(new Date("2026-12-21T16:00:00Z"));
    expect(await user.query(habits.overview, { goalId, today: "2026-12-21" })).toMatchObject({
      today: null, current: { done: 0, total: 0 }, review: { start: "2026-12-14", done: 1, total: 2 },
    });
    const request = { goalId, week: "2026-12-14", timeZone };
    const noteId = await user.mutation(habits.saveReview, request);
    expect(await user.mutation(habits.saveReview, request)).toBe(noteId);
    const note = await user.query(api.functions.notes.get, { noteId });
    expect(note).toMatchObject({ goalId });
    expect(note?.body).toContain("Lo hice 1 de los 2 días que registré.");
    expect(note?.body).toContain("¿Qué fue distinto");
  });

  test("blocks non-owners, unauthenticated users, stale dates and paused goals", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-19T16:00:00Z"));
    const { t, user, other, goalId } = await setup();
    const params = { goalId, today: "2026-12-19", timeZone, done: true };
    await expect(other.mutation(habits.create, { goalId, name: "No permitido" })).rejects.toThrow();
    await user.mutation(habits.create, { goalId, name: "Leer" });
    expect(await t.query(habits.overview, { goalId, today: params.today })).toBeNull();
    expect(await other.query(habits.overview, { goalId, today: params.today })).toBeNull();
    await expect(other.mutation(habits.recordToday, params)).rejects.toThrow();
    await expect(other.mutation(habits.saveReview, { goalId, timeZone, week: "2026-12-07" })).rejects.toThrow();
    await expect(user.mutation(habits.recordToday, { ...params, today: "2026-12-18" })).rejects.toThrow();
    await user.mutation(api.functions.goals.update, { goalId, status: "paused" });
    await expect(user.mutation(habits.recordToday, params)).rejects.toThrow();
  });

  test("deletes check-ins with the goal without deleting the reflection", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-20T16:00:00Z"));
    const { t, user, goalId } = await setup();
    await user.mutation(habits.create, { goalId, name: "Caminar" });
    await user.mutation(habits.recordToday, { goalId, timeZone, today: "2026-12-20", done: false });
    vi.setSystemTime(new Date("2026-12-21T16:00:00Z"));
    const noteId = await user.mutation(habits.saveReview, { goalId, week: "2026-12-14", timeZone });
    await user.mutation(api.functions.goals.remove, { goalId });
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    expect(await t.run((ctx) => ctx.db.query("habitWeeks").take(2))).toEqual([]);
    expect(await user.query(api.functions.notes.get, { noteId })).toMatchObject({ _id: noteId });
    expect((await user.query(api.functions.notes.get, { noteId }))?.goalId).toBeUndefined();
  });
});
