/**
 * 1RM Calculator — Epley and Brzycki formulas
 */

export function epley(weight: number, reps: number): number {
  if (reps <= 0) return 0;
  if (reps === 1) return weight;
  return Math.round(weight * (1 + reps / 30));
}

export function brzycki(weight: number, reps: number): number {
  if (reps <= 0) return 0;
  if (reps === 1) return weight;
  return Math.round(weight * (36 / (37 - reps)));
}

export function calculate1RM(
  weight: number,
  reps: number,
  formula: "epley" | "brzycki" = "epley",
): number {
  return formula === "epley" ? epley(weight, reps) : brzycki(weight, reps);
}
