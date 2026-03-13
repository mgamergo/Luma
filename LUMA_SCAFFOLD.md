# 🌙 Luma — Project Scaffold

> Your personal life OS. One app to rule them all.

---

## Tech Stack

| Layer           | Choice                          | Why                                               |
| --------------- | ------------------------------- | ------------------------------------------------- |
| Framework       | Expo SDK 51 + Expo Router v3    | File-based routing like Next.js App Router        |
| Language        | TypeScript                      | You already use it                                |
| Styling         | NativeWind v4                   | Tailwind in RN — zero learning curve              |
| Backend         | Convex                          | Real-time, you know it, cron support              |
| Auth            | Clerk (Expo SDK)                | You have experience, works great with Convex      |
| AI              | OpenRouter → Gemma 3 12B (free) | Already your setup in MacroMate                   |
| Health          | react-native-health-connect     | Android Health Connect for steps                  |
| Storage         | MMKV                            | Fast local key-value (active session persistence) |
| Package Manager | Bun                             | Your default                                      |

---

## Folder Structure

```
luma/
├── app/                          # Expo Router — all screens live here
│   ├── (auth)/
│   │   ├── sign-in.tsx
│   │   └── sign-up.tsx
│   ├── (onboarding)/
│   │   ├── welcome.tsx
│   │   └── macro-setup.tsx       # 2-step macro onboarding wizard
│   ├── (tabs)/                   # Bottom tab navigator
│   │   ├── _layout.tsx           # Tab bar config
│   │   ├── index.tsx             # Home — module cards dashboard
│   │   ├── strava.tsx            # Strava stats viewer
│   │   └── profile.tsx           # Profile + settings + card visibility
│   ├── macro/
│   │   ├── index.tsx             # Macro dashboard
│   │   └── history.tsx           # Past days meal history
│   ├── workout/
│   │   ├── index.tsx             # Workout dashboard (templates + quick start)
│   │   ├── active.tsx            # Active workout session screen
│   │   ├── session/[id].tsx      # Past session detail
│   │   ├── exercise/[id].tsx     # Exercise history + analytics
│   │   ├── templates.tsx         # Template (folder) management
│   │   ├── library.tsx           # Exercise library
│   │   ├── calendar.tsx          # Monthly calendar view
│   │   ├── analytics.tsx         # Progress charts
│   │   └── tools.tsx             # Plate calc + 1RM calc
│   ├── steps/
│   │   └── index.tsx             # Steps + Health Connect dashboard
│   ├── water/
│   │   └── index.tsx             # Water intake logger
│   ├── skincare/
│   │   ├── index.tsx             # Skincare routine dashboard
│   │   └── log.tsx               # Log skincare entry
│   ├── dsa/
│   │   ├── index.tsx             # DSA tracker dashboard
│   │   └── problem/[id].tsx      # Problem detail
│   ├── study/
│   │   ├── index.tsx             # Study tracker dashboard
│   │   └── entry/[id].tsx        # Course/topic detail + daily log entries
│   └── _layout.tsx               # Root layout (Clerk provider + Convex)
│
├── convex/                       # All backend lives here
│   ├── schema.ts                 # Full database schema
│   ├── users.ts                  # User queries/mutations
│   ├── macro/
│   │   ├── meals.ts              # Meal CRUD
│   │   ├── targets.ts            # Macro targets
│   │   └── aiMealCalc.ts         # Background job + OpenRouter call
│   ├── workout/
│   │   ├── exercises.ts          # Exercise library CRUD + seed
│   │   ├── sessions.ts           # Workout session CRUD
│   │   ├── sets.ts               # SetLog CRUD
│   │   ├── templates.ts          # WorkoutTemplate CRUD
│   │   ├── activities.ts         # ActivitySession CRUD
│   │   └── aiPlanGen.ts          # AI workout plan generator
│   ├── steps/
│   │   └── steps.ts              # Daily step log
│   ├── water/
│   │   └── water.ts              # Water log CRUD
│   ├── skincare/
│   │   └── skincare.ts           # Skincare routine + log CRUD
│   ├── dsa/
│   │   └── dsa.ts                # DSA problem log CRUD + link parser
│   ├── study/
│   │   └── study.ts              # Study entries + daily logs CRUD
│   ├── strava/
│   │   └── strava.ts             # Strava OAuth token + activity cache
│   └── crons.ts                  # Scheduled jobs (Strava sync 2x daily)
│
├── components/
│   ├── ui/                       # Shared primitives
│   │   ├── Card.tsx
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── Sheet.tsx             # Bottom sheet wrapper
│   │   ├── Toast.tsx
│   │   ├── ProgressBar.tsx
│   │   ├── DonutChart.tsx
│   │   └── LineChart.tsx
│   ├── home/
│   │   ├── ModuleCard.tsx        # Clickable home card per module
│   │   └── ModuleGrid.tsx        # Grid of visible cards
│   ├── macro/
│   │   ├── MacroChart.tsx
│   │   ├── MealRow.tsx
│   │   ├── AIMealModal.tsx
│   │   └── ManualMealModal.tsx
│   ├── workout/
│   │   ├── SetRow.tsx
│   │   ├── ExerciseCard.tsx
│   │   ├── RestTimer.tsx
│   │   ├── PlateCalculator.tsx
│   │   ├── OneRMCalculator.tsx
│   │   └── WorkoutSummaryModal.tsx
│   ├── dsa/
│   │   └── ProblemCard.tsx
│   └── study/
│       ├── CourseCard.tsx
│       └── DailyLogEntry.tsx
│
├── lib/
│   ├── openrouter.ts             # OpenRouter client (reused from MacroMate)
│   ├── strava.ts                 # Strava API helpers
│   ├── healthConnect.ts          # react-native-health-connect wrapper
│   ├── mmkv.ts                   # MMKV storage instance (active session)
│   ├── macroCalc.ts              # TDEE formula, macro defaults
│   ├── oneRM.ts                  # Epley + Brzycki formulas
│   └── dsaParser.ts              # LeetCode/GFG URL parser
│
├── hooks/
│   ├── useCurrentUser.ts         # Clerk + Convex user hook
│   ├── useActiveWorkout.ts       # Active session state via MMKV
│   ├── useHealthConnect.ts       # Steps from Health Connect
│   └── useModuleVisibility.ts    # Which cards are visible on home
│
├── constants/
│   ├── modules.ts                # Module metadata (id, name, icon, route, color)
│   ├── exercises.ts              # Seed data for exercise library (~200 exercises)
│   └── theme.ts                  # Design tokens (colors, spacing, typography)
│
└── assets/
    └── fonts/                    # Custom fonts
```

---

## Convex Schema (`convex/schema.ts`)

```typescript
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  // ─── Users ──────────────────────────────────────────────
  users: defineTable({
    clerkId: v.string(),
    email: v.string(),
    name: v.optional(v.string()),
    onboardingComplete: v.boolean(),
    // Home card visibility (true = show, false = hide)
    visibleModules: v.array(v.string()), // e.g. ["macro","workout","steps","water","skincare","dsa","study"]
    // Strava OAuth
    stravaAccessToken: v.optional(v.string()),
    stravaRefreshToken: v.optional(v.string()),
    stravaTokenExpiresAt: v.optional(v.number()),
    stravaAthleteId: v.optional(v.number()),
  }).index("by_clerk_id", ["clerkId"]),

  // ─── Macro Tracking ─────────────────────────────────────
  macroTargets: defineTable({
    userId: v.id("users"),
    // Personal info
    heightCm: v.number(),
    weightKg: v.number(),
    age: v.number(),
    gender: v.string(), // "male" | "female" | "other"
    bodyFatPct: v.optional(v.number()),
    activityLevel: v.string(), // "sedentary" | "lightly_active" | ...
    fitnessGoal: v.string(), // "lose" | "maintain" | "gain"
    // Daily targets
    calories: v.number(),
    proteinG: v.number(),
    carbsG: v.number(),
    fatsG: v.number(),
    fiberG: v.number(),
  }).index("by_user", ["userId"]),

  meals: defineTable({
    userId: v.id("users"),
    name: v.string(),
    mealType: v.string(), // "breakfast" | "lunch" | "dinner" | "snack"
    calories: v.number(),
    proteinG: v.number(),
    carbsG: v.number(),
    fatsG: v.number(),
    fiberG: v.number(), // Fixed: persisted unlike MacroMate
    loggedAt: v.number(), // Unix timestamp
    source: v.string(), // "ai" | "manual"
  }).index("by_user_date", ["userId", "loggedAt"]),

  aiMealJobs: defineTable({
    userId: v.id("users"),
    status: v.string(), // "pending" | "done" | "error"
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
    userId: v.optional(v.id("users")), // null = built-in
    name: v.string(),
    muscleGroup: v.string(),
    equipment: v.string(),
    isCustom: v.boolean(),
    isDeleted: v.optional(v.boolean()), // soft delete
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
    totalVolume: v.optional(v.number()), // computed on end
    personalBests: v.optional(v.array(v.string())), // exercise names
  })
    .index("by_user", ["userId"])
    .index("by_user_date", ["userId", "startedAt"]),

  setLogs: defineTable({
    sessionId: v.id("workoutSessions"),
    userId: v.id("users"),
    exerciseId: v.id("exercises"),
    reps: v.number(),
    weight: v.number(),
    unit: v.string(), // "kg" | "lb"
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
    unitPreference: v.string(), // "kg" | "lb"
    barbellWeightKg: v.number(),
    availablePlates: v.array(
      v.object({
        weightKg: v.number(),
        count: v.number(),
      }),
    ),
    defaultRestSeconds: v.number(),
    oneRmFormula: v.string(), // "epley" | "brzycki"
  }).index("by_user", ["userId"]),

  // ─── Water Logger ────────────────────────────────────────
  waterLogs: defineTable({
    userId: v.id("users"),
    amountMl: v.number(),
    loggedAt: v.number(),
  }).index("by_user_date", ["userId", "loggedAt"]),

  waterTargets: defineTable({
    userId: v.id("users"),
    dailyGoalMl: v.number(), // default 2500ml
  }).index("by_user", ["userId"]),

  // ─── Steps ──────────────────────────────────────────────
  stepLogs: defineTable({
    userId: v.id("users"),
    date: v.string(), // "YYYY-MM-DD"
    steps: v.number(),
    dailyGoal: v.number(), // default 10000
  }).index("by_user_date", ["userId", "date"]),

  // ─── Skincare ────────────────────────────────────────────
  skincareRoutines: defineTable({
    userId: v.id("users"),
    name: v.string(), // e.g. "Morning Routine"
    timeOfDay: v.string(), // "morning" | "evening" | "both"
    steps: v.array(
      v.object({
        order: v.number(),
        productName: v.string(),
        category: v.string(), // "cleanser" | "toner" | "serum" | "moisturizer" | "spf" | "other"
        notes: v.optional(v.string()),
      }),
    ),
  }).index("by_user", ["userId"]),

  skincareLog: defineTable({
    userId: v.id("users"),
    routineId: v.id("skincareRoutines"),
    completedSteps: v.array(v.number()), // step orders completed
    loggedAt: v.number(),
    notes: v.optional(v.string()),
    skinCondition: v.optional(v.string()), // "great" | "good" | "okay" | "bad"
  }).index("by_user_date", ["userId", "loggedAt"]),

  // ─── DSA Tracker ─────────────────────────────────────────
  dsaProblems: defineTable({
    userId: v.id("users"),
    platform: v.string(), // "leetcode" | "gfg"
    problemNumber: v.optional(v.string()),
    problemLink: v.string(),
    title: v.string(), // parsed from URL or manually entered
    difficulty: v.optional(v.string()), // "easy" | "medium" | "hard"
    tags: v.optional(v.array(v.string())), // parsed from problem page
    status: v.string(), // "todo" | "attempted" | "solved" | "revisit"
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
    title: v.string(), // e.g. "Node.js Internals Course"
    category: v.optional(v.string()), // "course" | "book" | "project" | "topic"
    description: v.optional(v.string()),
    status: v.string(), // "active" | "paused" | "completed"
    startedAt: v.number(),
    completedAt: v.optional(v.number()),
    totalMinutes: v.optional(v.number()), // auto-summed from logs
  }).index("by_user", ["userId"]),

  studyLogs: defineTable({
    userId: v.id("users"),
    topicId: v.id("studyTopics"),
    date: v.string(), // "YYYY-MM-DD"
    summary: v.string(), // What they did that day (brief text)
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
    type: v.string(), // "Run" | "Ride" | etc.
    distanceM: v.number(),
    movingTimeSec: v.number(),
    elapsedTimeSec: v.number(),
    totalElevationGain: v.number(),
    startDate: v.number(), // Unix timestamp
    averageSpeed: v.number(),
    maxSpeed: v.number(),
    averageHeartrate: v.optional(v.number()),
    summaryPolyline: v.optional(v.string()),
  })
    .index("by_user", ["userId"])
    .index("by_user_date", ["userId", "startDate"]),
});
```

---

## Convex Cron Jobs (`convex/crons.ts`)

```typescript
import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();

// Sync Strava activities twice a day — 6 AM and 8 PM IST (UTC+5:30)
// IST 6:00 AM = UTC 00:30 | IST 8:00 PM = UTC 14:30
crons.cron("strava-sync-morning", "30 0 * * *", internal.strava.syncAllUsers);
crons.cron("strava-sync-evening", "30 14 * * *", internal.strava.syncAllUsers);

export default crons;
```

---

## Module Metadata (`constants/modules.ts`)

```typescript
export const MODULES = [
  {
    id: "macro",
    label: "Macros",
    icon: "🍎",
    route: "/macro",
    color: "#FF6B6B",
    description: "Calories & nutrition",
  },
  {
    id: "workout",
    label: "Workout",
    icon: "💪",
    route: "/workout",
    color: "#4ECDC4",
    description: "Strength training",
  },
  {
    id: "steps",
    label: "Steps",
    icon: "👟",
    route: "/steps",
    color: "#45B7D1",
    description: "Daily step goal",
  },
  {
    id: "water",
    label: "Water",
    icon: "💧",
    route: "/water",
    color: "#96CEB4",
    description: "Hydration tracker",
  },
  {
    id: "skincare",
    label: "Skincare",
    icon: "🧴",
    route: "/skincare",
    color: "#FFEAA7",
    description: "Routine & skin log",
  },
  {
    id: "dsa",
    label: "DSA",
    icon: "🧠",
    route: "/dsa",
    color: "#DDA0DD",
    description: "LeetCode & GFG",
  },
  {
    id: "study",
    label: "Study",
    icon: "📚",
    route: "/study",
    color: "#F0A500",
    description: "Learning journal",
  },
  {
    id: "strava",
    label: "Strava",
    icon: "🏃",
    route: "/strava",
    color: "#FC4C02",
    description: "Runs & activities",
  },
] as const;

export type ModuleId = (typeof MODULES)[number]["id"];
```

---

## Copilot Agent Prompt (Use in VS Code Agent Mode)

> Copy this entire block into the GitHub Copilot Chat in **Agent Mode**. This is your bootstrapping prompt. Run it once to scaffold the full project.

---

```
You are a senior React Native developer helping me build "Luma" — a personal life OS mobile app for Android only.

## Tech Stack
- Expo SDK 51 + Expo Router v3 (file-based routing)
- TypeScript (strict)
- NativeWind v4 (Tailwind for React Native)
- Convex (real-time backend)
- Clerk (auth via @clerk/clerk-expo)
- Bun as package manager
- react-native-health-connect (Android Health Connect for steps)
- MMKV (fast local storage for active workout session persistence)
- OpenRouter API for AI features (model: google/gemma-3-12b-it:free)

## What I need you to do
Bootstrap the full project step by step. After EVERY step, tell me exactly:
1. What command to run (copy-pasteable)
2. What file to create or edit
3. What to do next

Do not generate all files at once. Go one logical step at a time and wait for me to confirm before continuing.

## Step order
1. Initialize Expo project with TypeScript template using bun
2. Install and configure NativeWind v4
3. Install and configure Clerk for Expo
4. Install and configure Convex
5. Set up Expo Router with root layout connecting Clerk + Convex providers
6. Create auth screens (sign-in, sign-up) using Clerk
7. Create the (tabs) layout with bottom navigation
8. Create the home screen with module cards grid (use constants/modules.ts for module data)
9. Set up Convex schema (I'll provide schema.ts — just scaffold the file)
10. Build modules one at a time, starting with: Macro Tracker → Workout → Steps → Water → Skincare → DSA → Study

## Design system
The app should feel like a premium personal app — not generic. Use:
- Dark theme as default
- NativeWind utility classes throughout
- Glassmorphism cards on the home screen (semi-transparent with blur)
- Each module has its own accent color (from constants/modules.ts)
- Smooth animations using react-native-reanimated (comes with Expo)
- Bottom sheets for modals (use @gorhom/bottom-sheet)

## Architecture rules
- All Convex queries/mutations go in convex/ — never call API from components directly
- Use useCurrentUser hook that reads from Clerk and syncs to Convex users table
- All screens check auth via Clerk's useAuth() before rendering
- MMKV stores active workout session so it survives app backgrounding
- Convex background jobs (actions) for AI calls — fire and forget pattern
- OpenRouter calls happen server-side in Convex actions, never from the client

## Module-specific notes

### Macro Tracker
- 2-step onboarding wizard (personal info → macro targets)
- AI meal calculator via OpenRouter (fire-and-forget job, reactive subscribe)
- Manual meal logging
- Donut chart showing daily macro progress
- Fix from MacroMate: fiber MUST be persisted to meal records
- Photo input for nutrition labels (planned v2 — skip for now but leave a placeholder button)

### Workout Tracker
- Exercise library with ~200 seeded exercises (seed via Convex mutation)
- Active session screen: log sets in ≤2 taps
- Pre-fill reps/weight from last session automatically
- Rest timer always visible during active session
- Active session must persist via MMKV if app is backgrounded
- Progressive overload: compare this session vs last session auto
- Plate calculator + 1RM calculator (Epley and Brzycki)
- AI workout plan generator (OpenRouter, fire-and-forget)
- Monthly calendar view of workout history
- Analytics charts per exercise (volume, max weight, max reps over time)

### Steps
- Read from Android Health Connect via react-native-health-connect
- Sync to Convex when app opens or is foregrounded
- Show today's steps vs daily goal with a progress ring
- 7-day step chart

### Water Logger
- Quick-add buttons (200ml, 350ml, 500ml, custom)
- Daily goal in ml (default 2500ml, user-configurable)
- Progress ring showing today's intake vs goal
- Log of today's entries with delete option

### Skincare
- Create morning/evening routines with ordered steps (product name, category, notes)
- Daily log: mark routine as completed, note skin condition (great/good/okay/bad)
- Calendar heatmap showing streak of completed routines
- Products list view

### DSA Tracker
- Add problem via: (1) paste LeetCode/GFG URL and auto-parse title + difficulty, OR (2) manual entry
- For URL parsing: use Convex action to fetch the page and extract title/difficulty/tags
- Problem status: todo / attempted / solved / revisit
- Fields: notes, time complexity, space complexity
- Dashboard: count by status + by difficulty
- Filter/search problems
- Platform filter: LeetCode vs GFG

### Study Tracker
- Create study topics/courses (title, category: course/book/project/topic, description)
- Daily log entries inside each topic (what did I do today, duration in minutes)
- Topic dashboard: show all active topics with last logged date + total hours
- Individual topic view: timeline of all daily logs
- Weekly summary: total study hours this week across all topics
- Simple bar chart: study hours per day (last 7 days)

### Strava Integration
- One-time OAuth connect flow (Strava OAuth2, store tokens in Convex)
- Convex cron syncs activities 2x daily (6 AM + 8 PM IST)
- Show recent runs with: name, distance, pace, time, elevation
- Weekly summary stats: total distance, total runs, total time
- Individual activity detail view

## Home screen behaviour
- Grid of module cards, 2 columns
- Each card shows: module icon, name, and a tiny live stat (today's calories, today's steps, etc.)
- Clicking a card navigates to that module
- User can toggle card visibility from Profile page
- Cards for hidden modules are not shown (not just greyed out — actually removed)

## Profile page
- Shows user's name + email from Clerk
- "Visible Modules" section: toggle switches for each module
- Link to macro settings (edit targets)
- Link to workout settings (unit preference, barbell weight, plates)
- Sign out button

## Environment variables needed (.env.local)
EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY=
EXPO_PUBLIC_CONVEX_URL=
OPENROUTER_API_KEY=         # server-side only, in Convex environment
STRAVA_CLIENT_ID=           # server-side only, in Convex environment
STRAVA_CLIENT_SECRET=       # server-side only, in Convex environment

## Start with Step 1
Initialize the project. Tell me the exact command to run and what to expect.
```

---

## Setup Sequence (Do These Manually First)

Before running the Copilot agent prompt, do these:

### 1. Create Clerk account

Go to [clerk.com](https://clerk.com) → Create application → Enable Email + Google sign-in → Copy the **Publishable Key**

### 2. Create Convex project

```bash
bunx convex dev
# follow prompts — creates project, gives you CONVEX_URL
```

### 3. Create OpenRouter account

Go to [openrouter.ai](https://openrouter.ai) → Get API key → Add to Convex environment:

```bash
bunx convex env set OPENROUTER_API_KEY=your_key_here
```

### 4. Strava API app (for later)

Go to [strava.com/settings/api](https://www.strava.com/settings/api) → Create app → Get Client ID + Secret → Add to Convex:

```bash
bunx convex env set STRAVA_CLIENT_ID=your_id
bunx convex env set STRAVA_CLIENT_SECRET=your_secret
```

---

## UI/UX Skill Note for Copilot

When you start building UI screens, tell Copilot:

> "Use the nextlevelbuilder/ui-ux-pro-max-skill principles: premium dark theme, glassmorphism cards, smooth reanimated transitions, 8pt grid spacing, no generic AI aesthetics. Each module has its own accent color. Typography should feel intentional — use a distinctive font pair."

---

## Enhanced Features (Beyond Your Spec)

Things I've added that go beyond what you listed:

| Feature                                       | Module   | Enhancement                           |
| --------------------------------------------- | -------- | ------------------------------------- |
| Fiber persisted to meal records               | Macro    | Fixed MacroMate gap                   |
| Skin condition mood tracker                   | Skincare | Adds context to routine logs          |
| Time + space complexity fields                | DSA      | Proper interview prep tracking        |
| Weekly study hours bar chart                  | Study    | Visualize consistency over time       |
| Auto-parse problem metadata via Convex action | DSA      | Just paste the link — no manual entry |
| Personal best detection at set write time     | Workout  | Instant celebration UX                |
| Activity type icons                           | Workout  | Visual distinction in cardio log      |
| Strava weekly summary card                    | Strava   | Quick glance at week's running stats  |
| Water quick-add buttons                       | Water    | 200/350/500ml one-tap logging         |
| Steps 7-day chart                             | Steps    | See your step trend at a glance       |

---

_Built for Chaitanya — Luma v1.0 scaffold_
