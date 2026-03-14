# Luma

A modular personal life-tracking app built with Expo and React Native. Luma consolidates health, fitness, learning, and daily habits into a single mobile experience with a real-time backend and proper authentication.

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Architecture](#architecture)
  - [Authentication](#authentication)
  - [Backend](#backend)
  - [Theming](#theming)
  - [Navigation](#navigation)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Environment Variables](#environment-variables)
  - [Running Locally](#running-locally)
- [Building for Production](#building-for-production)
- [Module Breakdown](#module-breakdown)
- [License](#license)

---

## Overview

Luma is designed around independent modules that users can toggle on or off from the profile screen. Each module has its own set of screens, Convex backend functions, and schema tables. The idea is a single daily-driver app that handles macro tracking, workouts, hydration, skincare routines, study logs, DSA practice, and Strava integration without needing five different apps.

The app ships as a standalone Android APK (or iOS build) through Expo Application Services (EAS). It uses Convex for the real-time database and server functions, and Clerk for authentication with Google OAuth and email/password support.

---

## Features

- **Macro Tracking** -- Log meals and track calories, protein, carbs, and fat against configurable daily targets. Auto-calculates TDEE using the Mifflin-St Jeor equation based on body stats and activity level.
- **Workout Logging** -- Exercise-centric workflow: browse a library of 140+ seeded exercises, tap to view history and personal records, log sets directly. Includes session history, a calendar view, analytics, and training tools (1RM calculator, plate loader, rest timer).
- **Step Tracking** -- Daily step count logging with weekly/monthly summaries.
- **Water Intake** -- Quick-log hydration with daily goals and visual progress.
- **Skincare Routine** -- Track morning and evening skincare routines with product management.
- **DSA Practice** -- Log data structures and algorithms problems, track difficulty, topics, and completion status.
- **Study Journal** -- Free-form study session logging with subject tagging and time tracking.
- **Strava Integration** -- Sync activities from Strava on a scheduled cron job (2x/day).
- **Dark / Light / System Theme** -- Persistent theme preference with runtime CSS variable injection.
- **Module Visibility** -- Users choose which modules appear on the home screen. Preferences sync to the backend.

---

## Tech Stack

| Layer              | Technology                   | Version |
| ------------------ | ---------------------------- | ------- |
| Framework          | Expo SDK                     | 55      |
| UI                 | React Native                 | 0.83.2  |
| Language           | TypeScript                   | 5.9     |
| Styling            | NativeWind (Tailwind CSS)    | 4.2     |
| Navigation         | Expo Router (file-based)     | 55      |
| Backend / Database | Convex                       | 1.33    |
| Authentication     | Clerk                        | 2.19    |
| Animations         | React Native Reanimated      | 4.2     |
| Gestures           | React Native Gesture Handler | 2.30    |
| Bottom Sheets      | @gorhom/bottom-sheet         | 5.2     |
| Charts             | react-native-gifted-charts   | 1.4     |
| Package Manager    | Bun                          | --      |

---

## Project Structure

```
luma/
├── app/                          # Screens (Expo Router file-based routing)
│   ├── _layout.tsx               # Root layout: providers, auth gate
│   ├── (auth)/                   # Sign-in, sign-up screens
│   ├── (onboarding)/             # Welcome flow, macro setup
│   ├── (tabs)/                   # Bottom tab bar (Home, Strava, Profile)
│   ├── macro/                    # Macro logging + history
│   ├── workout/                  # Workout dashboard, library, calendar, etc.
│   ├── steps/                    # Step tracking
│   ├── water/                    # Water intake
│   ├── skincare/                 # Skincare routines
│   ├── dsa/                      # DSA problem tracker
│   ├── study/                    # Study journal
│   └── profile/                  # Settings (macro targets, workout prefs)
├── convex/                       # Backend: schema, queries, mutations, crons
│   ├── schema.ts                 # Full database schema (18 tables)
│   ├── auth.config.ts            # Clerk JWT provider configuration
│   ├── users.ts                  # User sync + onboarding
│   ├── crons.ts                  # Scheduled jobs
│   ├── macro/                    # Meal + target CRUD
│   ├── workout/                  # Exercises, sessions, sets, templates, settings
│   ├── steps/
│   ├── water/
│   ├── skincare/
│   ├── dsa/
│   ├── study/
│   └── strava/
├── components/                   # Shared UI components
├── constants/                    # Theme tokens, module metadata, exercise seed data
├── hooks/                        # useTheme, useCurrentUser, useActiveWorkout, etc.
├── lib/                          # Utilities (file-system KV store, 1RM formulas)
├── global.css                    # Tailwind base + CSS variable declarations
├── tailwind.config.js            # NativeWind config with CSS variable references
├── metro.config.js               # Metro bundler + NativeWind integration
├── babel.config.js               # Babel preset with NativeWind JSX transform
├── eas.json                      # EAS Build profiles (dev, preview, production)
└── app.json                      # Expo configuration
```

---

## Architecture

### Authentication

Authentication is handled by Clerk with a custom Convex integration:

1. **ClerkProvider** wraps the app with a SecureStore-backed token cache for persistence across app restarts.
2. A custom `useAuthForConvex` hook wraps Clerk's `useAuth` and explicitly requests a JWT from the `"convex"` template. This is necessary because the default Clerk session token does not include the audience claim that Convex expects.
3. **ConvexProviderWithAuth** receives the token via `fetchAccessToken` and authenticates all backend calls.
4. An **AuthGate** component at the root handles routing: unauthenticated users are redirected to sign-in, and authenticated users in the auth group are redirected to the main tabs.
5. On first sign-in, the `getOrCreate` mutation in `convex/users.ts` syncs the Clerk user to the Convex `users` table.

Clerk is configured in `convex/auth.config.ts` with the issuer domain and `"convex"` as the required audience.

### Backend

Convex provides a real-time, serverless database with co-located TypeScript server functions:

- **Schema** (`convex/schema.ts`) defines 18 tables covering users, modules, meals, macro targets, workout sessions, exercises, sets, templates, workout settings, steps, water logs, skincare routines, skincare products, study entries, DSA problems, Strava tokens, and Strava activities.
- **Queries** are reactive -- the UI automatically updates when underlying data changes.
- **Mutations** handle all writes with server-side validation.
- **Cron jobs** (`convex/crons.ts`) schedule recurring tasks like Strava activity syncing.
- The Convex dev server runs locally during development (`npx convex dev`). For production, functions are deployed with `npx convex deploy`.

### Theming

The app supports light, dark, and system-following themes:

1. **ThemeProvider** (`hooks/useTheme.tsx`) manages the user's preference (persisted to a file-system-based KV store) and resolves `"system"` to the device's current color scheme via React Native's `useColorScheme`.
2. **CSS variables** are defined in `global.css` for both light (`:root`) and dark (`.dark`) palettes.
3. At runtime, a **ThemeVars** wrapper component in the root layout uses NativeWind's `vars()` API to inject the resolved CSS variable values onto a root `View`. This ensures all Tailwind classes like `bg-background` and `text-text` pick up the correct color values immediately when the theme changes.
4. The tab bar and other components that use inline styles read colors from `getColors(theme)` in `constants/theme.ts`.

This approach avoids relying on NativeWind's class-based dark mode toggling (which can be unreliable) and instead treats CSS variables as the single source of truth, swapped at runtime.

### Navigation

Expo Router provides file-system-based routing:

- **(tabs)** group: bottom tab bar with Home, Strava, and Profile screens.
- **(auth)** group: sign-in and sign-up screens, excluded from the tab bar.
- **(onboarding)** group: welcome flow and macro setup for new users.
- **Module screens** are organized by feature (`/macro`, `/workout`, `/dsa`, etc.) with dynamic routes for detail views (e.g., `/workout/exercise/[id]`).

Typed routes are enabled via the `experiments.typedRoutes` flag in `app.json`.

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 18+
- [Bun](https://bun.sh/) (used as the package manager)
- [Expo CLI](https://docs.expo.dev/get-started/installation/)
- [EAS CLI](https://docs.expo.dev/build/setup/) (`npm install -g eas-cli`)
- A [Clerk](https://clerk.com/) account with a project configured for Expo
- A [Convex](https://convex.dev/) account with a project created

### Installation

```bash
git clone https://github.com/your-username/luma.git
cd luma
bun install
```

### Environment Variables

Create a `.env.local` file in the project root:

```env
# Client-side (baked into the JS bundle at build time)
EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
EXPO_PUBLIC_CONVEX_URL=https://your-deployment.convex.cloud

# These are set in the Convex dashboard, not in .env.local
# CLERK_ISSUER_URL       -- Convex environment variable
# OPENROUTER_API_KEY     -- Convex environment variable (optional, for AI features)
# STRAVA_CLIENT_ID       -- Convex environment variable (optional, for Strava sync)
# STRAVA_CLIENT_SECRET   -- Convex environment variable (optional, for Strava sync)
```

For EAS cloud builds, set the `EXPO_PUBLIC_*` variables as EAS secrets:

```bash
eas secret:create --name EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY --value "pk_test_..."
eas secret:create --name EXPO_PUBLIC_CONVEX_URL --value "https://your-deployment.convex.cloud"
```

### Clerk Setup

1. Create a Clerk application at [clerk.com](https://clerk.com/).
2. Enable Google OAuth and/or Email authentication.
3. Create a JWT template named `"convex"` with the audience set to `"convex"`.
4. Copy the publishable key into your environment variables.

### Convex Setup

1. Create a Convex project at [convex.dev](https://convex.dev/).
2. Run `npx convex dev` to start the local dev server and sync your schema.
3. Set the Clerk issuer URL as an environment variable in the Convex dashboard.
4. Seed the exercise library: call the `workout/exercises:seed` mutation from the Convex dashboard.

### Running Locally

Start the Convex dev server:

```bash
npx convex dev
```

In a separate terminal, start the Expo dev server:

```bash
bun start
```

Scan the QR code with Expo Go on your device, or press `a` to open in an Android emulator.

---

## Building for Production

The project uses EAS Build with three profiles defined in `eas.json`:

| Profile       | Output           | Use Case                                    |
| ------------- | ---------------- | ------------------------------------------- |
| `development` | Dev client       | Local development with native modules       |
| `preview`     | APK              | Internal testing, direct install on Android |
| `production`  | AAB (App Bundle) | Google Play Store submission                |

To build a preview APK:

```bash
eas build --profile preview --platform android
```

To build for production:

```bash
# Deploy Convex functions to production first
npx convex deploy

# Then build the app bundle
eas build --profile production --platform android
```

The build runs on EAS servers. Once complete, the CLI outputs a URL where you can download the artifact. For preview builds, you can also scan the QR code to install directly on device.

---

## Module Breakdown

| Module   | Route       | Backend            | Description                                                                            |
| -------- | ----------- | ------------------ | -------------------------------------------------------------------------------------- |
| Macros   | `/macro`    | `convex/macro/`    | Meal logging, calorie/macro tracking, TDEE calculator                                  |
| Workout  | `/workout`  | `convex/workout/`  | Exercise library (140+), set logging, session history, analytics, templates, 1RM tools |
| Steps    | `/steps`    | `convex/steps/`    | Daily step count with weekly/monthly views                                             |
| Water    | `/water`    | `convex/water/`    | Hydration tracking with daily goals                                                    |
| Skincare | `/skincare` | `convex/skincare/` | AM/PM routine tracking, product management                                             |
| DSA      | `/dsa`      | `convex/dsa/`      | Problem logging with difficulty, topic, and status                                     |
| Study    | `/study`    | `convex/study/`    | Study session journal with subject tags                                                |
| Strava   | `/strava`   | `convex/strava/`   | Activity sync via OAuth + scheduled cron                                               |

Each module is independently toggleable from the profile screen. Visibility preferences are stored in the user's Convex record and reflected on the home dashboard.

---
