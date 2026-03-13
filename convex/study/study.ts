import { v } from "convex/values";
import { mutation, query } from "../_generated/server";

export const createTopic = mutation({
  args: {
    userId: v.id("users"),
    title: v.string(),
    category: v.optional(v.string()),
    description: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("studyTopics", {
      ...args,
      status: "active",
      startedAt: Date.now(),
    });
  },
});

export const getTopics = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("studyTopics")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();
  },
});

export const updateTopicStatus = mutation({
  args: {
    topicId: v.id("studyTopics"),
    status: v.string(),
  },
  handler: async (ctx, args) => {
    const updates: any = { status: args.status };
    if (args.status === "completed") {
      updates.completedAt = Date.now();
    }
    await ctx.db.patch(args.topicId, updates);
  },
});

export const addLog = mutation({
  args: {
    userId: v.id("users"),
    topicId: v.id("studyTopics"),
    date: v.string(),
    summary: v.string(),
    durationMinutes: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const logId = await ctx.db.insert("studyLogs", {
      ...args,
      loggedAt: Date.now(),
    });

    // Update total minutes on topic
    if (args.durationMinutes) {
      const topic = await ctx.db.get(args.topicId);
      if (topic) {
        await ctx.db.patch(args.topicId, {
          totalMinutes: (topic.totalMinutes ?? 0) + args.durationMinutes,
        });
      }
    }

    return logId;
  },
});

export const getLogsByTopic = query({
  args: { topicId: v.id("studyTopics") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("studyLogs")
      .withIndex("by_topic", (q) => q.eq("topicId", args.topicId))
      .collect();
  },
});

export const getRecentLogs = query({
  args: { userId: v.id("users"), days: v.number() },
  handler: async (ctx, args) => {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - args.days);
    const startStr = startDate.toISOString().split("T")[0];

    return await ctx.db
      .query("studyLogs")
      .withIndex("by_user_date", (q) =>
        q.eq("userId", args.userId).gte("date", startStr),
      )
      .collect();
  },
});
