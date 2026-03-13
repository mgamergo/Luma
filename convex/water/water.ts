import { v } from "convex/values";
import { mutation, query } from "../_generated/server";

export const logWater = mutation({
  args: {
    userId: v.id("users"),
    amountMl: v.number(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("waterLogs", {
      userId: args.userId,
      amountMl: args.amountMl,
      loggedAt: Date.now(),
    });
  },
});

export const getTodaysWater = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    return await ctx.db
      .query("waterLogs")
      .withIndex("by_user_date", (q) =>
        q.eq("userId", args.userId).gte("loggedAt", startOfDay.getTime()),
      )
      .collect();
  },
});

export const deleteWaterLog = mutation({
  args: { logId: v.id("waterLogs") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.logId);
  },
});

export const getTarget = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("waterTargets")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .unique();
  },
});

export const setTarget = mutation({
  args: {
    userId: v.id("users"),
    dailyGoalMl: v.number(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("waterTargets")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, { dailyGoalMl: args.dailyGoalMl });
      return existing._id;
    }

    return await ctx.db.insert("waterTargets", args);
  },
});
