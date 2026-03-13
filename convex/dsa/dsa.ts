import { v } from "convex/values";
import { mutation, query } from "../_generated/server";

export const addProblem = mutation({
  args: {
    userId: v.id("users"),
    platform: v.string(),
    problemNumber: v.optional(v.string()),
    problemLink: v.string(),
    title: v.string(),
    difficulty: v.optional(v.string()),
    tags: v.optional(v.array(v.string())),
    status: v.string(),
    notes: v.optional(v.string()),
    timeComplexity: v.optional(v.string()),
    spaceComplexity: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("dsaProblems", {
      ...args,
      solvedAt: args.status === "solved" ? Date.now() : undefined,
    });
  },
});

export const getAll = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("dsaProblems")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();
  },
});

export const getByStatus = query({
  args: { userId: v.id("users"), status: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("dsaProblems")
      .withIndex("by_user_status", (q) =>
        q.eq("userId", args.userId).eq("status", args.status),
      )
      .collect();
  },
});

export const updateStatus = mutation({
  args: {
    problemId: v.id("dsaProblems"),
    status: v.string(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.problemId, {
      status: args.status,
      solvedAt: args.status === "solved" ? Date.now() : undefined,
    });
  },
});

export const updateProblem = mutation({
  args: {
    problemId: v.id("dsaProblems"),
    notes: v.optional(v.string()),
    timeComplexity: v.optional(v.string()),
    spaceComplexity: v.optional(v.string()),
    status: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { problemId, ...updates } = args;
    const filtered = Object.fromEntries(
      Object.entries(updates).filter(([_, v]) => v !== undefined),
    );
    await ctx.db.patch(problemId, filtered);
  },
});

export const deleteProblem = mutation({
  args: { problemId: v.id("dsaProblems") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.problemId);
  },
});
