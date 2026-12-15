import { expect, test, vi } from "vitest";
import { generateText } from "ai";
import { makeT } from "../../testUtils";
import { api } from "../_generated/api";
import { journeys, questions } from "../journalContent";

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
test("answers stay out of notes and can only be read, edited or removed by their owner", async () => {
  const { a, b, t } = await setup();
  const input = {
    day: "2026-12-15",
    target: { kind: "daily" as const, prompt: questions[0] },
    body: "Un rato de lectura",
  };
  await expect(t.mutation(journal.saveAnswer, input)).rejects.toThrow();
  await expect(
    a.mutation(journal.saveAnswer, { ...input, body: " " }),
  ).rejects.toThrow();
  const id = await a.mutation(journal.saveAnswer, input);
  await expect(a.mutation(journal.saveAnswer, input)).rejects.toThrow();
  expect(await a.query(notes.list, {})).toEqual([]);
  expect((await a.query(journal.history, page)).page).toEqual([]);
  expect((await b.query(journal.answers, page)).page).toEqual([]);
  expect(await b.query(journal.getAnswer, { id })).toBeNull();
  expect(await t.query(journal.getAnswer, { id })).toBeNull();
  const [{ updated }] = (await a.query(journal.answers, page)).page;
  const edit = {
    ...input,
    target: { kind: "edit" as const, id, updated },
    body: "Otra respuesta",
  };
  await expect(b.mutation(journal.saveAnswer, edit)).rejects.toThrow();
  await expect(
    b.mutation(journal.removeAnswer, { id, updated }),
  ).rejects.toThrow();
  await expect(
    b.action(journal.reflect, {
      scope: "week",
      selection: [{ answerId: id, updated }],
    }),
  ).rejects.toThrow();
  await a.mutation(journal.saveAnswer, edit);
  await expect(a.mutation(journal.saveAnswer, edit)).rejects.toThrow();
  const saved = await a.query(journal.getAnswer, { id });
  expect(saved?.body).toBe(edit.body);
  await a.mutation(journal.removeAnswer, { id, updated: saved!.updatedAt });
  expect(await a.query(journal.getAnswer, { id })).toBeNull();
});
test("journeys require answered steps and resume after deletion", async () => {
  const { a, b } = await setup();
  const first = {
    day: "2026-12-15",
    body: "Un rato para mí",
    target: { kind: "journey" as const, journey: journeys[0].id, step: 0 },
  };
  const second = { ...first, target: { ...first.target, step: 1 } };
  await expect(a.mutation(journal.saveAnswer, second)).rejects.toThrow();
  const id = await a.mutation(journal.saveAnswer, first);
  await expect(b.mutation(journal.saveAnswer, second)).rejects.toThrow();
  await a.mutation(journal.saveAnswer, second);
  const saved = await a.query(journal.getAnswer, { id });
  expect(saved?.prompt).toBe(journeys[0].steps[0]);
  await a.mutation(journal.removeAnswer, { id, updated: saved!.updatedAt });
  expect(await a.mutation(journal.saveAnswer, first)).not.toBe(id);
  expect(await a.query(notes.list, {})).toEqual([]);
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
