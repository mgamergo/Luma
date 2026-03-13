import { v } from "convex/values";
import { mutation, query } from "../_generated/server";

export const get = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("macroTargets")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .unique();
  },
});

export const set = mutation({
  args: {
    userId: v.id("users"),
    heightCm: v.number(),
    weightKg: v.number(),
    age: v.number(),
    gender: v.string(),
    bodyFatPct: v.optional(v.number()),
    activityLevel: v.string(),
    fitnessGoal: v.string(),
    calories: v.number(),
    proteinG: v.number(),
    carbsG: v.number(),
    fatsG: v.number(),
    fiberG: v.number(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("macroTargets")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, args);
      return existing._id;
    }

    return await ctx.db.insert("macroTargets", args);
  },
});
