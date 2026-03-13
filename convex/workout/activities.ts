import { v } from "convex/values";
import { mutation, query } from "../_generated/server";

export const log = mutation({
  args: {
    userId: v.id("users"),
    activityType: v.string(),
    durationMinutes: v.number(),
    distanceKm: v.optional(v.number()),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("activitySessions", {
      ...args,
      performedAt: Date.now(),
    });
  },
});

export const getRecent = query({
  args: { userId: v.id("users"), limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("activitySessions")
      .withIndex("by_user_date", (q) => q.eq("userId", args.userId))
      .order("desc")
      .take(args.limit ?? 20);
  },
});

export const deleteActivity = mutation({
  args: { activityId: v.id("activitySessions") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.activityId);
  },
});
