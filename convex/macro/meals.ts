import { v } from "convex/values";
import { mutation, query } from "../_generated/server";

export const logMeal = mutation({
  args: {
    userId: v.id("users"),
    name: v.string(),
    mealType: v.string(),
    calories: v.number(),
    proteinG: v.number(),
    carbsG: v.number(),
    fatsG: v.number(),
    fiberG: v.number(),
    source: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("meals", {
      ...args,
      loggedAt: Date.now(),
    });
  },
});

export const getTodaysMeals = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    return await ctx.db
      .query("meals")
      .withIndex("by_user_date", (q) =>
        q.eq("userId", args.userId).gte("loggedAt", startOfDay.getTime()),
      )
      .collect();
  },
});

export const deleteMeal = mutation({
  args: { mealId: v.id("meals") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.mealId);
  },
});

export const getMealsByDateRange = query({
  args: {
    userId: v.id("users"),
    startDate: v.number(),
    endDate: v.number(),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("meals")
      .withIndex("by_user_date", (q) =>
        q
          .eq("userId", args.userId)
          .gte("loggedAt", args.startDate)
          .lte("loggedAt", args.endDate),
      )
      .collect();
  },
});
