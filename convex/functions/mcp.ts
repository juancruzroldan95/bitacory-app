import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import type { Id } from "../_generated/dataModel";
import { internal } from "../_generated/api";
import {
  action, internalMutation, internalQuery, mutation, query,
  type QueryCtx,
} from "../_generated/server";
import { hashMcpKey, MCP_KEY_LIFETIME, MCP_PATH, newMcpKey } from "../mcpKey";
import { insertNote } from "./notes";
import { insertGoal } from "./goals";

async function keyForUser(ctx: Pick<QueryCtx, "db">, userId: Id<"users">) {
  return ctx.db.query("mcpKeys").withIndex("by_user", (q) => q.eq("userId", userId)).unique();
}

async function activeKey(ctx: Pick<QueryCtx, "db">, keyHash: string) {
  const key = await ctx.db.query("mcpKeys").withIndex("by_hash", (q) => q.eq("keyHash", keyHash)).unique();
  if (!key || key.expiresAt <= Date.now() || !(await ctx.db.get(key.userId))) return null;
  return key;
}

export const status = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const key = await keyForUser(ctx, userId);
    const siteUrl = process.env.CONVEX_SITE_URL;
    return {
      endpoint: siteUrl ? new URL(MCP_PATH, siteUrl).href : null,
      expiresAt: key && key.expiresAt > Date.now() ? key.expiresAt : null,
    };
  },
});

export const issueKey = action({
  args: {},
  returns: v.string(),
  handler: async (ctx): Promise<string> => {
    if (!(await getAuthUserId(ctx))) throw new Error("Not authenticated");

    const key = newMcpKey();
    await ctx.runMutation(internal.functions.mcp.rotateKey, { keyHash: await hashMcpKey(key) });
    return key;
  },
});

export const rotateKey = internalMutation({
  args: { keyHash: v.string() },
  handler: async (ctx, { keyHash }) => {
    const userId = await getAuthUserId(ctx);
    if (!userId || !(await ctx.db.get(userId))) throw new Error("Not authenticated");

    const current = await keyForUser(ctx, userId);
    if (current) await ctx.db.delete(current._id);

    await ctx.db.insert("mcpKeys", { userId, keyHash, expiresAt: Date.now() + MCP_KEY_LIFETIME });
  },
});

export const revokeKey = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const current = await keyForUser(ctx, userId);
    if (current) await ctx.db.delete(current._id);
  },
});

export const isAuthorized = internalQuery({
  args: { keyHash: v.string() },
  handler: async (ctx, { keyHash }) => (await activeKey(ctx, keyHash)) !== null,
});

export const createNote = internalMutation({
  args: {
    keyHash: v.string(),
    title: v.string(),
    body: v.string(),
    tags: v.optional(v.array(v.string())),
  },
  handler: async (ctx, { keyHash, ...note }) => {
    const key = await activeKey(ctx, keyHash);
    if (!key) return null;
    return insertNote(ctx, key.userId, note);
  },
});

export const createGoal = internalMutation({
  args: {
    keyHash: v.string(),
    title: v.string(),
    description: v.optional(v.string()),
    milestones: v.optional(v.array(v.string())),
    targetDate: v.optional(v.string()),
  },
  handler: async (ctx, { keyHash, ...goal }) => {
    const key = await activeKey(ctx, keyHash);
    if (!key) return null;
    return insertGoal(ctx, key.userId, goal);
  },
});
