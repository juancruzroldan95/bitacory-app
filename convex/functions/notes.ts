import type { Id } from "../_generated/dataModel";
import type { MutationCtx } from "../_generated/server";
import { v } from "convex/values";
import { mutation, query, internalQuery, internalMutation } from "../_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

import { journalFields } from "../schema";
import { validDay } from "../journalContent";

const noteFields = {
  ...journalFields,
  _id: v.id("notes"),
  _creationTime: v.number(),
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
};

export const list = query({
  args: {},
  returns: v.array(v.object(noteFields)),
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    return ctx.db
      .query("notes")
      .withIndex("by_user_updatedAt", (q) => q.eq("userId", userId))
      .order("desc")
      .take(200);
  },
});

export const get = query({
  args: { noteId: v.id("notes") },
  returns: v.union(v.object(noteFields), v.null()),
  handler: async (ctx, { noteId }) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    const note = await ctx.db.get(noteId);
    if (!note || note.userId !== userId) return null;

    return note;
  },
});

export const search = query({
  args: { query: v.string() },
  returns: v.array(v.object(noteFields)),
  handler: async (ctx, { query: searchQuery }) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];
    if (!searchQuery.trim()) return [];

    return ctx.db
      .query("notes")
      .withSearchIndex("search_notes", (q) =>
        q.search("body", searchQuery).eq("userId", userId)
      )
      .take(20);
  },
});

export const getByGoalId = query({
  args: { goalId: v.id("goals") },
  returns: v.array(v.object(noteFields)),
  handler: async (ctx, { goalId }) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    return ctx.db
      .query("notes")
      .withIndex("by_user_goalId", (q) => q.eq("userId", userId).eq("goalId", goalId))
      .order("desc")
      .take(50);
  },
});

export const getByIds = internalQuery({
  args: { noteIds: v.array(v.id("notes")) },
  returns: v.array(v.object(noteFields)),
  handler: async (ctx, { noteIds }) => {
    const notes = await Promise.all(
      noteIds.slice(0, 5).map((id) => ctx.db.get(id))
    );
    return notes.filter((n): n is NonNullable<typeof n> => n !== null);
  },
});

export function insertNote(
  ctx: MutationCtx,
  userId: Id<"users">,
  { tags, ...fields }: {
    title: string;
    body: string;
    tags?: string[];
    goalId?: Id<"goals">;
    prompt?: string;
    revisit?: string;
    source?: Id<"notes">;
    automatic?: boolean;
  },
) {
  return ctx.db.insert("notes", {
    ...fields,
    userId,
    tags: tags?.slice(0, 10),
    updatedAt: Date.now(),
  });
}

export const create = mutation({
  args: {
    prompt: journalFields.prompt,
    revisit: journalFields.revisit,
    source: journalFields.source,
    title: v.string(),
    body: v.string(),
    tags: v.optional(v.array(v.string())),
    goalId: v.optional(v.id("goals")),
  },
  returns: v.id("notes"),
  handler: async (ctx, { title, body, tags, goalId, prompt, revisit, source }) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    if (prompt && prompt.length > 500) throw new Error("Invalid prompt");
    if (revisit !== undefined && !validDay(revisit)) throw new Error("Invalid date");
    if (source && (await ctx.db.get(source))?.userId !== userId) throw new Error("Note not found");
    return insertNote(ctx, userId, { title, body, tags, goalId, prompt, revisit, source });
  },
});

export const update = mutation({
  args: {
    noteId: v.id("notes"),
    title: v.optional(v.string()),
    body: v.optional(v.string()),
    tags: v.optional(v.array(v.string())),
    goalId: v.optional(v.union(v.id("goals"), v.null())),
  },
  returns: v.null(),
  handler: async (ctx, { noteId, title, body, tags, goalId }) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const note = await ctx.db.get(noteId);
    if (!note || note.userId !== userId) throw new Error("Note not found");

    const patch: Record<string, unknown> = { updatedAt: Date.now() };
    if (title !== undefined) patch.title = title;
    if (body !== undefined) {
      patch.body = body;
      if (body.trim() && (!note.body.trim() || note.automatic)) {
        patch.writtenAt = Date.now();
        patch.automatic = undefined;
      }
    }
    if (tags !== undefined) patch.tags = tags.slice(0, 10);
    if (goalId !== undefined) {
      patch.goalId = goalId === null ? undefined : goalId;
    }

    await ctx.db.patch(noteId, patch);
    return null;
  },
});

export const remove = mutation({
  args: { noteId: v.id("notes") },
  returns: v.null(),
  handler: async (ctx, { noteId }) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const note = await ctx.db.get(noteId);
    if (!note || note.userId !== userId) throw new Error("Note not found");

    const versions = await ctx.db
      .query("noteVersions")
      .withIndex("by_noteId", (q) => q.eq("noteId", noteId))
      .collect();
    for (const version of versions) {
      await ctx.db.delete(version._id);
    }

    await ctx.db.delete(noteId);
    return null;
  },
});

export const clearPendingAiEdit = mutation({
  args: { noteId: v.id("notes") },
  returns: v.null(),
  handler: async (ctx, { noteId }) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const note = await ctx.db.get(noteId);
    if (!note || note.userId !== userId) throw new Error("Note not found");

    await ctx.db.patch(noteId, { pendingAiEdit: undefined });
    return null;
  },
});

export const savePendingAiEdit = internalMutation({
  args: {
    noteId: v.id("notes"),
    proposedBody: v.string(),
    prompt: v.string(),
    userId: v.id("users"),
  },
  returns: v.null(),
  handler: async (ctx, { noteId, proposedBody, prompt, userId }) => {
    const note = await ctx.db.get(noteId);
    if (!note || note.userId !== userId) return null;
    await ctx.db.patch(noteId, {
      pendingAiEdit: {
        proposedBody: proposedBody.slice(0, 50_000),
        prompt: prompt.slice(0, 500),
        generatedAt: Date.now(),
      },
    });
    return null;
  },
});

export const internalCreate = internalMutation({
  args: {
    userId: v.id("users"),
    title: v.string(),
    body: v.string(),
    tags: v.optional(v.array(v.string())),
  },
  returns: v.id("notes"),
  handler: async (ctx, { userId, title, body, tags }) => {
    return insertNote(ctx, userId, { title, body, tags, automatic: true });
  },
});

export const applyAiEdit = internalMutation({
  args: {
    noteId: v.id("notes"),
    userId: v.id("users"),
    sessionId: v.id("sessions"),
    action: v.union(v.literal("append"), v.literal("replace")),
    content: v.string(),
    summary: v.string(),
  },
  returns: v.object({
    success: v.boolean(),
    noteTitle: v.string(),
    previousVersionId: v.id("noteVersions"),
  }),
  handler: async (ctx, { noteId, userId, sessionId, action, content, summary }) => {
    const note = await ctx.db.get(noteId);
    if (!note || note.userId !== userId) {
      throw new Error("Note not found or unauthorized");
    }

    // 1. Snapshot current note state into noteVersions before editing
    const previousVersionId = await ctx.db.insert("noteVersions", {
      noteId,
      userId,
      title: note.title,
      body: note.body,
      tags: note.tags,
      goalId: note.goalId,
      createdAt: Date.now(),
      author: "ai",
      actionType: "ai_edit",
      summary: summary.slice(0, 500),
      sessionId,
    });

    // 2. Compute new body
    const trimmedContent = content.trim();
    let newBody: string;
    if (action === "append") {
      newBody = note.body.trim()
        ? `${note.body.trim()}\n\n${trimmedContent}`
        : trimmedContent;
    } else {
      newBody = trimmedContent;
    }

    // 3. Update note
    await ctx.db.patch(noteId, {
      body: newBody,
      updatedAt: Date.now(),
    });

    return {
      success: true,
      noteTitle: note.title,
      previousVersionId,
    };
  },
});
