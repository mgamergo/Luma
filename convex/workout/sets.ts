import { v } from "convex/values";
import { mutation, query } from "../_generated/server";

export const logSet = mutation({
  args: {
    sessionId: v.id("workoutSessions"),
    userId: v.id("users"),
    exerciseId: v.id("exercises"),
    reps: v.number(),
    weight: v.number(),
    unit: v.string(),
    notes: v.optional(v.string()),
    isPersonalBest: v.boolean(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("setLogs", {
      ...args,
      loggedAt: Date.now(),
    });
  },
});

/**
 * Quick-log: logs multiple sets for an exercise.
 * Auto-creates a session for today or reuses an existing one.
 * Auto-detects personal bests by comparing against history.
 */
export const quickLog = mutation({
  args: {
    userId: v.id("users"),
    exerciseId: v.id("exercises"),
    sets: v.array(
      v.object({
        weight: v.number(),
        reps: v.number(),
      }),
    ),
  },
  handler: async (ctx, args) => {
    const { userId, exerciseId, sets } = args;
    const now = Date.now();

    // Find today's boundaries (UTC)
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    // Try to reuse today's session
    const todaySessions = await ctx.db
      .query("workoutSessions")
      .withIndex("by_user_date", (q) =>
        q
          .eq("userId", userId)
          .gte("startedAt", todayStart.getTime())
          .lte("startedAt", todayEnd.getTime()),
      )
      .collect();

    let sessionId;
    if (todaySessions.length > 0) {
      sessionId = todaySessions[0]._id;
    } else {
      sessionId = await ctx.db.insert("workoutSessions", {
        userId,
        startedAt: now,
        endedAt: now,
      });
    }

    // Get history to detect PRs
    const history = await ctx.db
      .query("setLogs")
      .withIndex("by_user_exercise", (q) =>
        q.eq("userId", userId).eq("exerciseId", exerciseId),
      )
      .collect();

    const bestHistoricWeight = history.reduce(
      (max, s) => Math.max(max, s.weight),
      0,
    );

    let totalVolume = 0;
    const loggedIds = [];

    for (const set of sets) {
      const isPersonalBest = set.weight > bestHistoricWeight;
      totalVolume += set.weight * set.reps;

      const id = await ctx.db.insert("setLogs", {
        sessionId,
        userId,
        exerciseId,
        reps: set.reps,
        weight: set.weight,
        unit: "kg",
        isPersonalBest,
        loggedAt: now,
      });
      loggedIds.push(id);
    }

    // Update session volume
    const session = await ctx.db.get(sessionId);
    await ctx.db.patch(sessionId, {
      endedAt: now,
      totalVolume: (session?.totalVolume ?? 0) + totalVolume,
    });

    return { sessionId, loggedIds, totalVolume };
  },
});

export const getBySession = query({
  args: { sessionId: v.id("workoutSessions") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("setLogs")
      .withIndex("by_session", (q) => q.eq("sessionId", args.sessionId))
      .collect();
  },
});

export const getExerciseHistory = query({
  args: { userId: v.id("users"), exerciseId: v.id("exercises") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("setLogs")
      .withIndex("by_user_exercise", (q) =>
        q.eq("userId", args.userId).eq("exerciseId", args.exerciseId),
      )
      .collect();
  },
});

/**
 * Returns recently logged exercises (deduplicated) with last set info.
 * Used for the "Recent Exercises" list on the workout dashboard.
 */
export const getRecentExercises = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    // Get all set logs for user, most recent first
    const allSets = await ctx.db
      .query("setLogs")
      .filter((q) => q.eq(q.field("userId"), args.userId))
      .order("desc")
      .take(500);

    // Deduplicate by exerciseId, keep most recent
    const seen = new Set<string>();
    const results: Array<{
      exerciseId: string;
      lastWeight: number;
      lastReps: number;
      lastDate: number;
    }> = [];

    for (const set of allSets) {
      if (seen.has(set.exerciseId)) continue;
      seen.add(set.exerciseId);
      results.push({
        exerciseId: set.exerciseId,
        lastWeight: set.weight,
        lastReps: set.reps,
        lastDate: set.loggedAt,
      });
      if (results.length >= 10) break;
    }

    return results;
  },
});
