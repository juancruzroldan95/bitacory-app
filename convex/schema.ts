import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

export const journalFields = {
  prompt: v.optional(v.string()),
  revisit: v.optional(v.string()),
  source: v.optional(v.id("notes")),
  writtenAt: v.optional(v.number()),
  automatic: v.optional(v.boolean()),
};

const applicationTables = {
  journalAnswers: defineTable({
    userId: v.id("users"),
    kind: v.union(v.literal("daily"), v.literal("mood"), v.literal("journey")),
    day: v.string(),
    prompt: v.string(),
    journey: v.optional(v.string()),
    step: v.optional(v.number()),
    body: v.string(),
    updatedAt: v.number(),
  })
    .index("by_day", ["userId", "day", "prompt"])
    .index("by_step", ["userId", "journey", "step"]),
  checkIns: defineTable({
    userId: v.id("users"),
    day: v.string(),
    mood: v.number(),
    factors: v.array(v.string()),
    comment: v.string(),
  }).index("by_user_day", ["userId","day"]),
  mcpKeys: defineTable({
    userId: v.id("users"),
    keyHash: v.string(),
    expiresAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_hash", ["keyHash"]),

  notes: defineTable({
    ...journalFields,
    userId: v.id("users"),
    title: v.string(),
    body: v.string(),
    tags: v.optional(v.array(v.string())),
    goalId: v.optional(v.id("goals")),
    updatedAt: v.number(),
    pendingAiEdit: v.optional(v.object({
      proposedBody: v.string(),
      prompt: v.string(),
      generatedAt: v.number(),
    })),
  })
    .index("by_user", ["userId"])
    .index("by_source", ["userId", "source"])
    .index("by_user_updatedAt", ["userId", "updatedAt"])
    .index("by_user_goalId", ["userId", "goalId"])
    .searchIndex("search_notes", {
      searchField: "body",
      filterFields: ["userId"],
    }),

  sessions: defineTable({
    userId: v.id("users"),
    title: v.string(),
    agentThreadId: v.optional(v.string()),
    summary: v.optional(v.string()),
    themes: v.optional(v.array(v.string())),
    summaryGeneratedAt: v.optional(v.number()),
  }).index("by_user", ["userId"]),

  profiles: defineTable({
    userId: v.id("users"),
    displayName: v.string(),
    avatarId: v.optional(v.id("_storage")),
    therapySchedule: v.optional(
      v.object({
        frequency: v.union(v.literal("weekly"), v.literal("biweekly"), v.literal("monthly")),
        dayOfWeek: v.number(),
        timeOfDay: v.string(),
        notifyPreSession: v.boolean(),
        notifyPostSession: v.boolean(),
      })
    ),
  }).index("by_user", ["userId"]),

  habitWeeks: defineTable({
    goalId: v.id("goals"),
    week: v.string(),
    days: v.array(v.object({ day: v.string(), done: v.boolean() })),
    reviewNoteId: v.optional(v.id("notes")),
  }).index("by_goalId_week", ["goalId", "week"]),

  goals: defineTable({
    userId: v.id("users"),
    title: v.string(),
    description: v.optional(v.string()),
    category: v.optional(v.string()),
    status: v.union(v.literal("in_progress"), v.literal("completed"), v.literal("paused")),
    milestones: v.array(
      v.object({
        id: v.string(),
        title: v.string(),
        completed: v.boolean(),
        completedAt: v.optional(v.number()),
      })
    ),
    targetDate: v.optional(v.string()),
    habit: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_user_status", ["userId", "status"]),

  noteVersions: defineTable({
    noteId: v.id("notes"),
    userId: v.id("users"),
    title: v.string(),
    body: v.string(),
    tags: v.optional(v.array(v.string())),
    goalId: v.optional(v.id("goals")),
    createdAt: v.number(),
    author: v.union(v.literal("ai"), v.literal("user")),
    actionType: v.union(
      v.literal("ai_edit"),
      v.literal("manual_checkpoint"),
      v.literal("restore_rollback")
    ),
    summary: v.optional(v.string()),
    sessionId: v.optional(v.id("sessions")),
  })
    .index("by_noteId", ["noteId", "createdAt"])
    .index("by_user", ["userId"])
    .index("by_session", ["sessionId"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});
