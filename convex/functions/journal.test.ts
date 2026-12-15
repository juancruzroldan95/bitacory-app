import { expect, test, vi } from "vitest";
import { generateText } from "ai";
import { makeT } from "../../testUtils";
import { api } from "../_generated/api";
import { journeys } from "../journalContent";

vi.mock("ai", () => ({
  generateText: vi.fn(async () => ({ text: "Una reflexión de prueba" })),
}));
const { journal, notes } = api.functions;
async function setup() {
  const t = makeT();
  const user = async () =>
    t.withIdentity({
      subject: await t.run((ctx) => ctx.db.insert("users", {})),
    });
  return { t, a: await user(), b: await user() };
}
const page = { paginationOpts: { cursor: null, numItems: 100 } };
test("check-ins are private, editable and validated by calendar date", async () => {
  const { t, a, b } = await setup();
  const input = {
    day: "2026-12-15",
    mood: 2,
    factors: ["Salud"],
    comment: "Hoy",
  };
  const month = { month: "2026-12" };
  await expect(t.mutation(journal.saveMood, input)).rejects.toThrow();
  await expect(
    a.mutation(journal.saveMood, { ...input, day: "2026-02-29" }),
  ).rejects.toThrow();
  await expect(
    a.mutation(journal.saveMood, { ...input, mood: 5 }),
  ).rejects.toThrow();
  await a.mutation(journal.saveMood, input);
  await a.mutation(journal.saveMood, { ...input, mood: 4 });
  expect(await a.query(journal.month, month)).toMatchObject([
    { ...input, mood: 4 },
  ]);
  expect(await b.query(journal.month, month)).toEqual([]);
  expect(await t.query(journal.month, month)).toEqual([]);
});
test("journeys resume empty steps, require writing, and recover after deletion", async () => {
  const { t, a, b } = await setup();
  const first = { journey: journeys[0].id, step: 0 };
  const next = { ...first, step: 1 };
  await expect(t.mutation(journal.nextStep, first)).rejects.toThrow();
  const noteId = await a.mutation(journal.nextStep, first);
  expect(await a.mutation(journal.nextStep, first)).toBe(noteId);
  await a.mutation(notes.update, { noteId, body: "  " });
  await expect(a.mutation(journal.nextStep, next)).rejects.toThrow();
  await a.mutation(notes.update, { noteId, body: "Un rato para mí" });
  expect((await a.query(journal.history, page)).page).toMatchObject([
    { written: true, prompt: journeys[0].steps[0] },
  ]);
  expect((await b.query(journal.history, page)).page).toEqual([]);
  await expect(b.mutation(journal.nextStep, next)).rejects.toThrow();
  const second = await a.mutation(journal.nextStep, next);
  await a.mutation(notes.remove, { noteId });
  expect(await a.mutation(journal.nextStep, first)).not.toBe(noteId);
  expect(await a.mutation(journal.nextStep, next)).toBe(second);
});
test("links are private and removed notes do not appear in replies", async () => {
  const { a, b } = await setup();
  const data = { title: "Carta", body: "Hola", revisit: "2027-01-01" };
  const source = await a.mutation(notes.create, data);
  await expect(b.mutation(notes.create, { ...data, source })).rejects.toThrow();
  const noteId = await a.mutation(notes.create, { ...data, source });
  expect(await a.query(journal.replies, { source })).toMatchObject([
    { id: noteId },
  ]);
  expect(await b.query(journal.replies, { source })).toEqual([]);
  await a.mutation(notes.remove, { noteId });
  expect(await a.query(journal.replies, { source })).toEqual([]);
});
test("AI receives only the explicitly selected version of an owned note", async () => {
  const { t, a, b } = await setup();
  const id = await a.mutation(notes.create, {
    title: "Prueba",
    body: "Elegida",
  });
  await a.mutation(notes.create, { title: "Privada", body: "Sin compartir" });
  const updated = (await a.query(notes.get, { noteId: id }))!.updatedAt;
  const input = { selection: [{ id, updated }], scope: "week" as const };
  await expect(t.action(journal.reflect, input)).rejects.toThrow();
  await expect(b.action(journal.reflect, input)).rejects.toThrow();
  await expect(
    a.action(journal.reflect, {
      ...input,
      selection: [{ id, updated: updated - 1 }],
    }),
  ).rejects.toThrow();
  await expect(
    a.action(journal.reflect, { ...input, selection: [] }),
  ).rejects.toThrow();
  expect(generateText).not.toHaveBeenCalled();
  expect(await a.action(journal.reflect, input)).toBe(
    "Una reflexión de prueba",
  );
  const prompt = vi.mocked(generateText).mock.calls[0][0].prompt;
  expect(prompt).toContain("Elegida");
  expect(prompt).not.toContain("Sin compartir");
});
