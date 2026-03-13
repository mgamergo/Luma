import { v } from "convex/values";
import { mutation, query } from "../_generated/server";

export const start = mutation({
  args: {
    userId: v.id("users"),
    templateId: v.optional(v.id("workoutTemplates")),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("workoutSessions", {
      userId: args.userId,
      templateId: args.templateId,
      startedAt: Date.now(),
    });
  },
});

export const end = mutation({
  args: {
    sessionId: v.id("workoutSessions"),
    notes: v.optional(v.string()),
    totalVolume: v.optional(v.number()),
    personalBests: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    const { sessionId, ...updates } = args;
    await ctx.db.patch(sessionId, {
      ...updates,
      endedAt: Date.now(),
    });
  },
});

export const getRecent = query({
  args: { userId: v.id("users"), limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const sessions = await ctx.db
      .query("workoutSessions")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .order("desc")
      .take(args.limit ?? 20);
    return sessions;
  },
});

export const getById = query({
  args: { sessionId: v.id("workoutSessions") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.sessionId);
  },
});

export const getAllByUser = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("workoutSessions")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .order("desc")
      .collect();
  },
});

export const deleteSession = mutation({
  args: { sessionId: v.id("workoutSessions") },
  handler: async (ctx, args) => {
    // Delete all set logs for this session
    const sets = await ctx.db
      .query("setLogs")
      .withIndex("by_session", (q) => q.eq("sessionId", args.sessionId))
      .collect();
    for (const set of sets) {
      await ctx.db.delete(set._id);
    }
    await ctx.db.delete(args.sessionId);
  },
});
