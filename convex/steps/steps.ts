import { v } from "convex/values";
import { mutation, query } from "../_generated/server";

export const logSteps = mutation({
  args: {
    userId: v.id("users"),
    date: v.string(),
    steps: v.number(),
    dailyGoal: v.number(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("stepLogs")
      .withIndex("by_user_date", (q) =>
        q.eq("userId", args.userId).eq("date", args.date),
      )
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, {
        steps: args.steps,
        dailyGoal: args.dailyGoal,
      });
      return existing._id;
    }

    return await ctx.db.insert("stepLogs", args);
  },
});

export const getToday = query({
  args: { userId: v.id("users"), date: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("stepLogs")
      .withIndex("by_user_date", (q) =>
        q.eq("userId", args.userId).eq("date", args.date),
      )
      .unique();
  },
});

export const getWeek = query({
  args: { userId: v.id("users"), dates: v.array(v.string()) },
  handler: async (ctx, args) => {
    const results = [];
    for (const date of args.dates) {
      const log = await ctx.db
        .query("stepLogs")
        .withIndex("by_user_date", (q) =>
          q.eq("userId", args.userId).eq("date", date),
        )
        .unique();
      results.push({
        date,
        steps: log?.steps ?? 0,
        dailyGoal: log?.dailyGoal ?? 10000,
      });
    }
    return results;
  },
});
