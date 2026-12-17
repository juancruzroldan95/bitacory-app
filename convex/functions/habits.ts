import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
import { internal } from "../_generated/api";
import { internalMutation, mutation, query } from "../_generated/server";
import type { QueryCtx } from "../_generated/server";
import type { Id } from "../_generated/dataModel";
import { habitDay, habitWeek, shiftHabitDay } from "../habitDates";
import { validDay } from "../journalContent";
import { insertNote } from "./notes";

const goalArgs = { goalId: v.id("goals") };
const question = "¿Qué fue distinto los días en que lo hiciste?";
const noDaysDoneQuestion = "¿Qué te habría facilitado dar el primer paso?";

async function ownedGoal(ctx: QueryCtx, goalId: Id<"goals">) {
  const userId = await getAuthUserId(ctx);
  if (!userId) return null;
  const goal = await ctx.db.get(goalId);
  return goal?.userId === userId ? goal : null;
}

function loadWeek(ctx: QueryCtx, goalId: Id<"goals">, week: string) {
  return ctx.db.query("habitWeeks")
    .withIndex("by_goalId_week", (q) => q.eq("goalId", goalId).eq("week", week))
    .unique();
}

function countDays(days: ReadonlyArray<{ done: boolean }>) {
  return { done: days.filter((day) => day.done).length, total: days.length };
}

export const overview = query({
  args: { ...goalArgs, today: v.string() },
  returns: v.union(v.null(), v.object({
    today: v.union(v.boolean(), v.null()),
    current: v.object({ done: v.number(), total: v.number() }),
    review: v.union(v.null(), v.object({
      start: v.string(), end: v.string(), done: v.number(), total: v.number(),
      question: v.string(), noteId: v.union(v.id("notes"), v.null()),
    })),
  })),
  handler: async (ctx, { goalId, today }) => {
    const goal = await ownedGoal(ctx, goalId);
    if (!goal?.habit || !validDay(today)) return null;
    const start = habitWeek(today);
    const previousStart = shiftHabitDay(start, -7);
    const [current, prior] = await Promise.all([
      loadWeek(ctx, goalId, start),
      loadWeek(ctx, goalId, previousStart),
    ]);
    const days = (current?.days ?? []).filter((day) => day.day <= today);
    const review = prior?.days.length ? countDays(prior.days) : null;
    const savedNote = prior?.reviewNoteId ? await ctx.db.get(prior.reviewNoteId) : null;
    return {
      today: days.find((day) => day.day === today)?.done ?? null,
      current: countDays(days),
      review: review && {
        start: previousStart, end: shiftHabitDay(start, -1), ...review,
        question: review.done ? question : noDaysDoneQuestion,
        noteId: savedNote?.userId === goal.userId ? savedNote._id : null,
      },
    };
  },
});

export const create = mutation({
  args: { ...goalArgs, name: v.string() },
  returns: v.null(),
  handler: async (ctx, { goalId, name }) => {
    const goal = await ownedGoal(ctx, goalId);
    if (!goal || goal.status !== "in_progress") throw new Error("Objetivo no disponible");
    if (goal.habit) throw new Error("Este objetivo ya tiene un hábito");
    const value = name.trim();
    if (!value || value.length > 100 || /[\r\n]/.test(value)) throw new Error("Nombre de hábito inválido");
    await ctx.db.patch(goalId, { habit: value, updatedAt: Date.now() });
    return null;
  },
});

export const recordToday = mutation({
  args: { ...goalArgs, today: v.string(), timeZone: v.string(), done: v.boolean() },
  returns: v.null(),
  handler: async (ctx, { goalId, today, timeZone, done }) => {
    const goal = await ownedGoal(ctx, goalId);
    if (!goal?.habit || goal.status !== "in_progress") throw new Error("Hábito no disponible");
    if (today !== habitDay(Date.now(), timeZone)) throw new Error("Cambió el día");
    const week = habitWeek(today);
    const row = await loadWeek(ctx, goalId, week);
    const days = [...(row?.days ?? []).filter((day) => day.day !== today), { day: today, done }];
    if (row) await ctx.db.patch(row._id, { days });
    else await ctx.db.insert("habitWeeks", { goalId, week, days });
    return null;
  },
});

export const saveReview = mutation({
  args: { ...goalArgs, week: v.string(), timeZone: v.string() },
  returns: v.id("notes"),
  handler: async (ctx, { goalId, week, timeZone }) => {
    const goal = await ownedGoal(ctx, goalId);
    if (!goal?.habit) throw new Error("Hábito no disponible");
    const today = habitDay(Date.now(), timeZone);
    if (week !== shiftHabitDay(habitWeek(today), -7)) throw new Error("Cambió la semana");
    const row = await loadWeek(ctx, goalId, week);
    if (!row?.days.length) throw new Error("No hay registros para esta semana");
    if (row.reviewNoteId) {
      const existing = await ctx.db.get(row.reviewNoteId);
      if (existing?.userId === goal.userId) return existing._id;
    }
    const { done, total } = countDays(row.days);
    const prompt = done ? question : noDaysDoneQuestion;
    const noteId = await insertNote(ctx, goal.userId, {
      goalId,
      title: `Revisión semanal · ${goal.habit}`,
      body: `Semana del ${week.split("-").reverse().join("/")}\n\nLo hice ${done} de los ${total} días que registré.\n\n${prompt}\n`,
    });
    await ctx.db.patch(row._id, { reviewNoteId: noteId });
    return noteId;
  },
});

export const clearGoalWeeks = internalMutation({
  args: goalArgs,
  returns: v.null(),
  handler: async (ctx, { goalId }) => {
    if (await ctx.db.get(goalId)) return null;
    const rows = await ctx.db.query("habitWeeks")
      .withIndex("by_goalId_week", (q) => q.eq("goalId", goalId))
      .take(100);
    for (const row of rows) await ctx.db.delete(row._id);
    if (rows.length === 100) await ctx.scheduler.runAfter(0, internal.functions.habits.clearGoalWeeks, { goalId });
    return null;
  },
});
