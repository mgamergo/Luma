import { v } from "convex/values";
import { mutation, query } from "../_generated/server";

export const get = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("userWorkoutSettings")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .unique();
  },
});

export const set = mutation({
  args: {
    userId: v.id("users"),
    unitPreference: v.string(),
    barbellWeightKg: v.number(),
    availablePlates: v.array(
      v.object({
        weightKg: v.number(),
        count: v.number(),
      }),
    ),
    defaultRestSeconds: v.number(),
    oneRmFormula: v.string(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("userWorkoutSettings")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, args);
      return existing._id;
    }

    return await ctx.db.insert("userWorkoutSettings", args);
  },
});
