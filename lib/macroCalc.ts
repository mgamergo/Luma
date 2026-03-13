/**
 * TDEE Calculation using Mifflin-St Jeor Equation
 */

type Gender = "male" | "female" | "other";
type ActivityLevel =
  | "sedentary"
  | "lightly_active"
  | "moderately_active"
  | "very_active"
  | "extra_active";
type FitnessGoal = "lose" | "maintain" | "gain";

const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  lightly_active: 1.375,
  moderately_active: 1.55,
  very_active: 1.725,
  extra_active: 1.9,
};

const GOAL_ADJUSTMENTS: Record<FitnessGoal, number> = {
  lose: -500,
  maintain: 0,
  gain: 300,
};

export function calculateBMR(
  weightKg: number,
  heightCm: number,
  age: number,
  gender: Gender,
): number {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return gender === "female" ? base - 161 : base + 5;
}

export function calculateTDEE(
  weightKg: number,
  heightCm: number,
  age: number,
  gender: Gender,
  activityLevel: ActivityLevel,
): number {
  const bmr = calculateBMR(weightKg, heightCm, age, gender);
  return Math.round(bmr * ACTIVITY_MULTIPLIERS[activityLevel]);
}

export function calculateMacros(
  weightKg: number,
  heightCm: number,
  age: number,
  gender: Gender,
  activityLevel: ActivityLevel,
  fitnessGoal: FitnessGoal,
) {
  const tdee = calculateTDEE(weightKg, heightCm, age, gender, activityLevel);
  const targetCalories = Math.round(tdee + GOAL_ADJUSTMENTS[fitnessGoal]);

  // Protein: 2g per kg bodyweight
  const proteinG = Math.round(weightKg * 2);
  // Fats: 25% of calories
  const fatsG = Math.round((targetCalories * 0.25) / 9);
  // Carbs: remaining calories
  const carbsG = Math.round((targetCalories - proteinG * 4 - fatsG * 9) / 4);
  // Fiber: 14g per 1000cal
  const fiberG = Math.round((targetCalories / 1000) * 14);

  return {
    calories: targetCalories,
    proteinG,
    carbsG,
    fatsG,
    fiberG,
  };
}
