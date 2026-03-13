/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as crons from "../crons.js";
import type * as dsa_dsa from "../dsa/dsa.js";
import type * as macro_meals from "../macro/meals.js";
import type * as macro_targets from "../macro/targets.js";
import type * as skincare_skincare from "../skincare/skincare.js";
import type * as steps_steps from "../steps/steps.js";
import type * as study_study from "../study/study.js";
import type * as users from "../users.js";
import type * as water_water from "../water/water.js";
import type * as workout_activities from "../workout/activities.js";
import type * as workout_exercises from "../workout/exercises.js";
import type * as workout_sessions from "../workout/sessions.js";
import type * as workout_sets from "../workout/sets.js";
import type * as workout_settings from "../workout/settings.js";
import type * as workout_templates from "../workout/templates.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  crons: typeof crons;
  "dsa/dsa": typeof dsa_dsa;
  "macro/meals": typeof macro_meals;
  "macro/targets": typeof macro_targets;
  "skincare/skincare": typeof skincare_skincare;
  "steps/steps": typeof steps_steps;
  "study/study": typeof study_study;
  users: typeof users;
  "water/water": typeof water_water;
  "workout/activities": typeof workout_activities;
  "workout/exercises": typeof workout_exercises;
  "workout/sessions": typeof workout_sessions;
  "workout/sets": typeof workout_sets;
  "workout/settings": typeof workout_settings;
  "workout/templates": typeof workout_templates;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
