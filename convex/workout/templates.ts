import { v } from "convex/values";
import { mutation, query } from "../_generated/server";

export const create = mutation({
  args: {
    userId: v.id("users"),
    name: v.string(),
    exercises: v.array(
      v.object({
        exerciseId: v.id("exercises"),
        order: v.number(),
        note: v.optional(v.string()),
      }),
    ),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("workoutTemplates", args);
  },
});

export const getAll = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("workoutTemplates")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();
  },
});

export const getById = query({
  args: { templateId: v.id("workoutTemplates") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.templateId);
  },
});

export const update = mutation({
  args: {
    templateId: v.id("workoutTemplates"),
    name: v.optional(v.string()),
    exercises: v.optional(
      v.array(
        v.object({
          exerciseId: v.id("exercises"),
          order: v.number(),
          note: v.optional(v.string()),
        }),
      ),
    ),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { templateId, ...updates } = args;
    const filtered: Record<string, unknown> = {};
    for (const [k, val] of Object.entries(updates)) {
      if (val !== undefined) filtered[k] = val;
    }
    await ctx.db.patch(templateId, filtered);
  },
});

export const deleteTemplate = mutation({
  args: { templateId: v.id("workoutTemplates") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.templateId);
  },
});
