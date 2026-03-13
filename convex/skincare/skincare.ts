import { v } from "convex/values";
import { mutation, query } from "../_generated/server";

export const createRoutine = mutation({
  args: {
    userId: v.id("users"),
    name: v.string(),
    timeOfDay: v.string(),
    steps: v.array(
      v.object({
        order: v.number(),
        productName: v.string(),
        category: v.string(),
        notes: v.optional(v.string()),
      }),
    ),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("skincareRoutines", args);
  },
});

export const getRoutines = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("skincareRoutines")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();
  },
});

export const deleteRoutine = mutation({
  args: { routineId: v.id("skincareRoutines") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.routineId);
  },
});

export const logRoutineCompletion = mutation({
  args: {
    userId: v.id("users"),
    routineId: v.id("skincareRoutines"),
    completedSteps: v.array(v.number()),
    notes: v.optional(v.string()),
    skinCondition: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("skincareLog", {
      ...args,
      loggedAt: Date.now(),
    });
  },
});

export const getTodaysLogs = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    return await ctx.db
      .query("skincareLog")
      .withIndex("by_user_date", (q) =>
        q.eq("userId", args.userId).gte("loggedAt", startOfDay.getTime()),
      )
      .collect();
  },
});
