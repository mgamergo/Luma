import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  // ─── Users ──────────────────────────────────────────────
  users: defineTable({
    clerkId: v.string(),
    email: v.string(),
    name: v.optional(v.string()),
    onboardingComplete: v.boolean(),
    visibleModules: v.array(v.string()),
    stravaAccessToken: v.optional(v.string()),
    stravaRefreshToken: v.optional(v.string()),
    stravaTokenExpiresAt: v.optional(v.number()),
    stravaAthleteId: v.optional(v.number()),
  }).index("by_clerk_id", ["clerkId"]),

  // ─── Macro Tracking ─────────────────────────────────────
  macroTargets: defineTable({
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
  }).index("by_user", ["userId"]),

  meals: defineTable({
    userId: v.id("users"),
    name: v.string(),
    mealType: v.string(),
    calories: v.number(),
    proteinG: v.number(),
    carbsG: v.number(),
    fatsG: v.number(),
    fiberG: v.number(),
    loggedAt: v.number(),
    source: v.string(),
  }).index("by_user_date", ["userId", "loggedAt"]),

  aiMealJobs: defineTable({
    userId: v.id("users"),
    status: v.string(),
    input: v.string(),
    mealType: v.string(),
    result: v.optional(
      v.object({
        name: v.string(),
        calories: v.number(),
        proteinG: v.number(),
        carbsG: v.number(),
        fatsG: v.number(),
        fiberG: v.number(),
      }),
    ),
    error: v.optional(v.string()),
  }).index("by_user", ["userId"]),

  // ─── Workout Tracker ─────────────────────────────────────
  exercises: defineTable({
    userId: v.optional(v.id("users")),
    name: v.string(),
    muscleGroup: v.string(),
    equipment: v.string(),
    isCustom: v.boolean(),
    isDeleted: v.optional(v.boolean()),
  })
    .index("by_user", ["userId"])
    .index("by_muscle_group", ["muscleGroup"])
    .searchIndex("search_name", { searchField: "name" }),

  workoutTemplates: defineTable({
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
  }).index("by_user", ["userId"]),

  workoutSessions: defineTable({
    userId: v.id("users"),
    templateId: v.optional(v.id("workoutTemplates")),
    startedAt: v.number(),
    endedAt: v.optional(v.number()),
    notes: v.optional(v.string()),
    totalVolume: v.optional(v.number()),
    personalBests: v.optional(v.array(v.string())),
  })
    .index("by_user", ["userId"])
    .index("by_user_date", ["userId", "startedAt"]),

  setLogs: defineTable({
    sessionId: v.id("workoutSessions"),
    userId: v.id("users"),
    exerciseId: v.id("exercises"),
    reps: v.number(),
    weight: v.number(),
    unit: v.string(),
    notes: v.optional(v.string()),
    loggedAt: v.number(),
    isPersonalBest: v.boolean(),
  })
    .index("by_session", ["sessionId"])
    .index("by_user_exercise", ["userId", "exerciseId"]),

  activitySessions: defineTable({
    userId: v.id("users"),
    activityType: v.string(),
    durationMinutes: v.number(),
    distanceKm: v.optional(v.number()),
    notes: v.optional(v.string()),
    performedAt: v.number(),
  }).index("by_user_date", ["userId", "performedAt"]),

  userWorkoutSettings: defineTable({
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
  }).index("by_user", ["userId"]),

  // ─── Water Logger ────────────────────────────────────────
  waterLogs: defineTable({
    userId: v.id("users"),
    amountMl: v.number(),
    loggedAt: v.number(),
  }).index("by_user_date", ["userId", "loggedAt"]),

  waterTargets: defineTable({
    userId: v.id("users"),
    dailyGoalMl: v.number(),
  }).index("by_user", ["userId"]),

  // ─── Steps ──────────────────────────────────────────────
  stepLogs: defineTable({
    userId: v.id("users"),
    date: v.string(),
    steps: v.number(),
    dailyGoal: v.number(),
  }).index("by_user_date", ["userId", "date"]),

  // ─── Skincare ────────────────────────────────────────────
  skincareRoutines: defineTable({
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
  }).index("by_user", ["userId"]),

  skincareLog: defineTable({
    userId: v.id("users"),
    routineId: v.id("skincareRoutines"),
    completedSteps: v.array(v.number()),
    loggedAt: v.number(),
    notes: v.optional(v.string()),
    skinCondition: v.optional(v.string()),
  }).index("by_user_date", ["userId", "loggedAt"]),

  // ─── DSA Tracker ─────────────────────────────────────────
  dsaProblems: defineTable({
    userId: v.id("users"),
    platform: v.string(),
    problemNumber: v.optional(v.string()),
    problemLink: v.string(),
    title: v.string(),
    difficulty: v.optional(v.string()),
    tags: v.optional(v.array(v.string())),
    status: v.string(),
    notes: v.optional(v.string()),
    solvedAt: v.optional(v.number()),
    timeComplexity: v.optional(v.string()),
    spaceComplexity: v.optional(v.string()),
  })
    .index("by_user", ["userId"])
    .index("by_user_status", ["userId", "status"])
    .index("by_user_platform", ["userId", "platform"]),

  // ─── Study Tracker ───────────────────────────────────────
  studyTopics: defineTable({
    userId: v.id("users"),
    title: v.string(),
    category: v.optional(v.string()),
    description: v.optional(v.string()),
    status: v.string(),
    startedAt: v.number(),
    completedAt: v.optional(v.number()),
    totalMinutes: v.optional(v.number()),
  }).index("by_user", ["userId"]),

  studyLogs: defineTable({
    userId: v.id("users"),
    topicId: v.id("studyTopics"),
    date: v.string(),
    summary: v.string(),
    durationMinutes: v.optional(v.number()),
    loggedAt: v.number(),
  })
    .index("by_topic", ["topicId"])
    .index("by_user_date", ["userId", "date"]),

  // ─── Strava Cache ────────────────────────────────────────
  stravaActivities: defineTable({
    userId: v.id("users"),
    stravaId: v.number(),
    name: v.string(),
    type: v.string(),
    distanceM: v.number(),
    movingTimeSec: v.number(),
    elapsedTimeSec: v.number(),
    totalElevationGain: v.number(),
    startDate: v.number(),
    averageSpeed: v.number(),
    maxSpeed: v.number(),
    averageHeartrate: v.optional(v.number()),
    summaryPolyline: v.optional(v.string()),
  })
    .index("by_user", ["userId"])
    .index("by_user_date", ["userId", "startDate"]),
});
