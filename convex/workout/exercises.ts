import { v } from "convex/values";
import { mutation, query } from "../_generated/server";

export const getAll = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("exercises")
      .filter((q) => q.neq(q.field("isDeleted"), true))
      .collect();
  },
});

export const getById = query({
  args: { exerciseId: v.id("exercises") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.exerciseId);
  },
});

export const getByMuscleGroup = query({
  args: { muscleGroup: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("exercises")
      .withIndex("by_muscle_group", (q) =>
        q.eq("muscleGroup", args.muscleGroup),
      )
      .filter((q) => q.neq(q.field("isDeleted"), true))
      .collect();
  },
});

export const search = query({
  args: { searchTerm: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("exercises")
      .withSearchIndex("search_name", (q) => q.search("name", args.searchTerm))
      .take(20);
  },
});

export const create = mutation({
  args: {
    userId: v.id("users"),
    name: v.string(),
    muscleGroup: v.string(),
    equipment: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("exercises", {
      ...args,
      isCustom: true,
    });
  },
});

export const softDelete = mutation({
  args: { exerciseId: v.id("exercises") },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.exerciseId, { isDeleted: true });
  },
});

// Seed exercises from the constants file
export const seed = mutation({
  args: {
    exercises: v.array(
      v.object({
        name: v.string(),
        muscleGroup: v.string(),
        equipment: v.string(),
      }),
    ),
  },
  handler: async (ctx, args) => {
    // Check if exercises already seeded
    const existing = await ctx.db.query("exercises").take(1);
    if (existing.length > 0) return { seeded: false, count: 0 };

    let count = 0;
    for (const ex of args.exercises) {
      await ctx.db.insert("exercises", {
        ...ex,
        isCustom: false,
      });
      count++;
    }
    return { seeded: true, count };
  },
});
