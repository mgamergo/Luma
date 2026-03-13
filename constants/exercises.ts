export interface SeedExercise {
  name: string;
  muscleGroup: string;
  equipment: string;
}

export const MUSCLE_GROUPS = [
  "Chest",
  "Back",
  "Shoulders",
  "Biceps",
  "Triceps",
  "Legs",
  "Glutes",
  "Core",
  "Forearms",
  "Calves",
  "Full Body",
  "Cardio",
] as const;

export const EQUIPMENT_TYPES = [
  "Barbell",
  "Dumbbell",
  "Cable",
  "Machine",
  "Bodyweight",
  "Kettlebell",
  "Band",
  "Smith Machine",
  "Other",
] as const;

export const SEED_EXERCISES: SeedExercise[] = [
  // ─── Chest ────────────────────────────────────────────
  {
    name: "Flat Barbell Bench Press",
    muscleGroup: "Chest",
    equipment: "Barbell",
  },
  {
    name: "Incline Barbell Bench Press",
    muscleGroup: "Chest",
    equipment: "Barbell",
  },
  {
    name: "Decline Barbell Bench Press",
    muscleGroup: "Chest",
    equipment: "Barbell",
  },
  { name: "Flat Dumbbell Press", muscleGroup: "Chest", equipment: "Dumbbell" },
  {
    name: "Incline Dumbbell Press",
    muscleGroup: "Chest",
    equipment: "Dumbbell",
  },
  {
    name: "Decline Dumbbell Press",
    muscleGroup: "Chest",
    equipment: "Dumbbell",
  },
  { name: "Dumbbell Fly", muscleGroup: "Chest", equipment: "Dumbbell" },
  { name: "Incline Dumbbell Fly", muscleGroup: "Chest", equipment: "Dumbbell" },
  { name: "Cable Fly", muscleGroup: "Chest", equipment: "Cable" },
  { name: "Cable Crossover", muscleGroup: "Chest", equipment: "Cable" },
  { name: "Machine Chest Press", muscleGroup: "Chest", equipment: "Machine" },
  { name: "Pec Deck", muscleGroup: "Chest", equipment: "Machine" },
  { name: "Push-Up", muscleGroup: "Chest", equipment: "Bodyweight" },
  { name: "Diamond Push-Up", muscleGroup: "Chest", equipment: "Bodyweight" },
  { name: "Dips (Chest)", muscleGroup: "Chest", equipment: "Bodyweight" },
  { name: "Landmine Press", muscleGroup: "Chest", equipment: "Barbell" },
  {
    name: "Smith Machine Bench Press",
    muscleGroup: "Chest",
    equipment: "Smith Machine",
  },

  // ─── Back ─────────────────────────────────────────────
  { name: "Barbell Row", muscleGroup: "Back", equipment: "Barbell" },
  { name: "Pendlay Row", muscleGroup: "Back", equipment: "Barbell" },
  { name: "Deadlift", muscleGroup: "Back", equipment: "Barbell" },
  { name: "Sumo Deadlift", muscleGroup: "Back", equipment: "Barbell" },
  { name: "Romanian Deadlift", muscleGroup: "Back", equipment: "Barbell" },
  { name: "Dumbbell Row", muscleGroup: "Back", equipment: "Dumbbell" },
  { name: "Chest-Supported Row", muscleGroup: "Back", equipment: "Dumbbell" },
  { name: "Seated Cable Row", muscleGroup: "Back", equipment: "Cable" },
  { name: "Lat Pulldown", muscleGroup: "Back", equipment: "Cable" },
  { name: "Close-Grip Lat Pulldown", muscleGroup: "Back", equipment: "Cable" },
  { name: "Straight-Arm Pulldown", muscleGroup: "Back", equipment: "Cable" },
  { name: "Face Pull", muscleGroup: "Back", equipment: "Cable" },
  { name: "Pull-Up", muscleGroup: "Back", equipment: "Bodyweight" },
  { name: "Chin-Up", muscleGroup: "Back", equipment: "Bodyweight" },
  {
    name: "Neutral Grip Pull-Up",
    muscleGroup: "Back",
    equipment: "Bodyweight",
  },
  { name: "Inverted Row", muscleGroup: "Back", equipment: "Bodyweight" },
  { name: "T-Bar Row", muscleGroup: "Back", equipment: "Barbell" },
  { name: "Machine Row", muscleGroup: "Back", equipment: "Machine" },
  { name: "Rack Pull", muscleGroup: "Back", equipment: "Barbell" },
  { name: "Dumbbell Pullover", muscleGroup: "Back", equipment: "Dumbbell" },
  { name: "Meadows Row", muscleGroup: "Back", equipment: "Barbell" },
  { name: "Helms Row", muscleGroup: "Back", equipment: "Dumbbell" },
  { name: "Seal Row", muscleGroup: "Back", equipment: "Barbell" },

  // ─── Shoulders ────────────────────────────────────────
  { name: "Overhead Press", muscleGroup: "Shoulders", equipment: "Barbell" },
  {
    name: "Seated Dumbbell Press",
    muscleGroup: "Shoulders",
    equipment: "Dumbbell",
  },
  { name: "Arnold Press", muscleGroup: "Shoulders", equipment: "Dumbbell" },
  { name: "Lateral Raise", muscleGroup: "Shoulders", equipment: "Dumbbell" },
  { name: "Cable Lateral Raise", muscleGroup: "Shoulders", equipment: "Cable" },
  { name: "Front Raise", muscleGroup: "Shoulders", equipment: "Dumbbell" },
  { name: "Rear Delt Fly", muscleGroup: "Shoulders", equipment: "Dumbbell" },
  { name: "Cable Rear Delt Fly", muscleGroup: "Shoulders", equipment: "Cable" },
  { name: "Upright Row", muscleGroup: "Shoulders", equipment: "Barbell" },
  {
    name: "Machine Shoulder Press",
    muscleGroup: "Shoulders",
    equipment: "Machine",
  },
  { name: "Reverse Pec Deck", muscleGroup: "Shoulders", equipment: "Machine" },
  { name: "Barbell Shrug", muscleGroup: "Shoulders", equipment: "Barbell" },
  { name: "Dumbbell Shrug", muscleGroup: "Shoulders", equipment: "Dumbbell" },
  { name: "Push Press", muscleGroup: "Shoulders", equipment: "Barbell" },
  { name: "Lu Raise", muscleGroup: "Shoulders", equipment: "Dumbbell" },
  {
    name: "Handstand Push-Up",
    muscleGroup: "Shoulders",
    equipment: "Bodyweight",
  },

  // ─── Biceps ───────────────────────────────────────────
  { name: "Barbell Curl", muscleGroup: "Biceps", equipment: "Barbell" },
  { name: "EZ Bar Curl", muscleGroup: "Biceps", equipment: "Barbell" },
  { name: "Dumbbell Curl", muscleGroup: "Biceps", equipment: "Dumbbell" },
  { name: "Hammer Curl", muscleGroup: "Biceps", equipment: "Dumbbell" },
  {
    name: "Incline Dumbbell Curl",
    muscleGroup: "Biceps",
    equipment: "Dumbbell",
  },
  { name: "Preacher Curl", muscleGroup: "Biceps", equipment: "Barbell" },
  { name: "Concentration Curl", muscleGroup: "Biceps", equipment: "Dumbbell" },
  { name: "Cable Curl", muscleGroup: "Biceps", equipment: "Cable" },
  { name: "Spider Curl", muscleGroup: "Biceps", equipment: "Dumbbell" },
  { name: "Bayesian Curl", muscleGroup: "Biceps", equipment: "Cable" },
  { name: "Machine Curl", muscleGroup: "Biceps", equipment: "Machine" },
  { name: "Reverse Curl", muscleGroup: "Biceps", equipment: "Barbell" },

  // ─── Triceps ──────────────────────────────────────────
  {
    name: "Close-Grip Bench Press",
    muscleGroup: "Triceps",
    equipment: "Barbell",
  },
  { name: "Skull Crusher", muscleGroup: "Triceps", equipment: "Barbell" },
  { name: "Tricep Pushdown", muscleGroup: "Triceps", equipment: "Cable" },
  {
    name: "Overhead Tricep Extension",
    muscleGroup: "Triceps",
    equipment: "Cable",
  },
  {
    name: "Dumbbell Tricep Extension",
    muscleGroup: "Triceps",
    equipment: "Dumbbell",
  },
  { name: "French Press", muscleGroup: "Triceps", equipment: "Barbell" },
  { name: "Dumbbell Kickback", muscleGroup: "Triceps", equipment: "Dumbbell" },
  { name: "Dips (Triceps)", muscleGroup: "Triceps", equipment: "Bodyweight" },
  { name: "JM Press", muscleGroup: "Triceps", equipment: "Barbell" },
  {
    name: "Machine Tricep Extension",
    muscleGroup: "Triceps",
    equipment: "Machine",
  },

  // ─── Legs ─────────────────────────────────────────────
  { name: "Barbell Squat", muscleGroup: "Legs", equipment: "Barbell" },
  { name: "Front Squat", muscleGroup: "Legs", equipment: "Barbell" },
  { name: "Goblet Squat", muscleGroup: "Legs", equipment: "Dumbbell" },
  { name: "Leg Press", muscleGroup: "Legs", equipment: "Machine" },
  { name: "Hack Squat", muscleGroup: "Legs", equipment: "Machine" },
  { name: "Leg Extension", muscleGroup: "Legs", equipment: "Machine" },
  { name: "Leg Curl", muscleGroup: "Legs", equipment: "Machine" },
  { name: "Seated Leg Curl", muscleGroup: "Legs", equipment: "Machine" },
  { name: "Bulgarian Split Squat", muscleGroup: "Legs", equipment: "Dumbbell" },
  { name: "Walking Lunge", muscleGroup: "Legs", equipment: "Dumbbell" },
  { name: "Step-Up", muscleGroup: "Legs", equipment: "Dumbbell" },
  { name: "Barbell Lunge", muscleGroup: "Legs", equipment: "Barbell" },
  { name: "Sissy Squat", muscleGroup: "Legs", equipment: "Bodyweight" },
  { name: "Pendulum Squat", muscleGroup: "Legs", equipment: "Machine" },
  { name: "Belt Squat", muscleGroup: "Legs", equipment: "Machine" },
  {
    name: "Smith Machine Squat",
    muscleGroup: "Legs",
    equipment: "Smith Machine",
  },
  { name: "Nordic Curl", muscleGroup: "Legs", equipment: "Bodyweight" },
  { name: "Good Morning", muscleGroup: "Legs", equipment: "Barbell" },

  // ─── Glutes ───────────────────────────────────────────
  { name: "Hip Thrust", muscleGroup: "Glutes", equipment: "Barbell" },
  { name: "Cable Pull-Through", muscleGroup: "Glutes", equipment: "Cable" },
  { name: "Glute Kickback (Cable)", muscleGroup: "Glutes", equipment: "Cable" },
  { name: "Glute Bridge", muscleGroup: "Glutes", equipment: "Bodyweight" },
  {
    name: "Dumbbell Romanian Deadlift",
    muscleGroup: "Glutes",
    equipment: "Dumbbell",
  },
  { name: "Single Leg RDL", muscleGroup: "Glutes", equipment: "Dumbbell" },
  {
    name: "Hip Abduction Machine",
    muscleGroup: "Glutes",
    equipment: "Machine",
  },
  { name: "Fire Hydrant", muscleGroup: "Glutes", equipment: "Bodyweight" },

  // ─── Core ─────────────────────────────────────────────
  { name: "Plank", muscleGroup: "Core", equipment: "Bodyweight" },
  { name: "Hanging Leg Raise", muscleGroup: "Core", equipment: "Bodyweight" },
  { name: "Cable Crunch", muscleGroup: "Core", equipment: "Cable" },
  { name: "Ab Wheel Rollout", muscleGroup: "Core", equipment: "Other" },
  { name: "Russian Twist", muscleGroup: "Core", equipment: "Bodyweight" },
  { name: "Bicycle Crunch", muscleGroup: "Core", equipment: "Bodyweight" },
  { name: "Decline Sit-Up", muscleGroup: "Core", equipment: "Bodyweight" },
  { name: "Weighted Crunch", muscleGroup: "Core", equipment: "Machine" },
  { name: "Pallof Press", muscleGroup: "Core", equipment: "Cable" },
  { name: "Dead Bug", muscleGroup: "Core", equipment: "Bodyweight" },
  { name: "Mountain Climbers", muscleGroup: "Core", equipment: "Bodyweight" },
  { name: "Dragon Flag", muscleGroup: "Core", equipment: "Bodyweight" },

  // ─── Forearms ─────────────────────────────────────────
  { name: "Wrist Curl", muscleGroup: "Forearms", equipment: "Barbell" },
  { name: "Reverse Wrist Curl", muscleGroup: "Forearms", equipment: "Barbell" },
  { name: "Farmer's Walk", muscleGroup: "Forearms", equipment: "Dumbbell" },

  // ─── Calves ───────────────────────────────────────────
  { name: "Standing Calf Raise", muscleGroup: "Calves", equipment: "Machine" },
  { name: "Seated Calf Raise", muscleGroup: "Calves", equipment: "Machine" },
  { name: "Donkey Calf Raise", muscleGroup: "Calves", equipment: "Machine" },
  {
    name: "Single Leg Calf Raise",
    muscleGroup: "Calves",
    equipment: "Bodyweight",
  },
  {
    name: "Smith Machine Calf Raise",
    muscleGroup: "Calves",
    equipment: "Smith Machine",
  },

  // ─── Full Body / Compound ─────────────────────────────
  { name: "Clean and Press", muscleGroup: "Full Body", equipment: "Barbell" },
  { name: "Power Clean", muscleGroup: "Full Body", equipment: "Barbell" },
  { name: "Snatch", muscleGroup: "Full Body", equipment: "Barbell" },
  { name: "Thruster", muscleGroup: "Full Body", equipment: "Barbell" },
  {
    name: "Kettlebell Swing",
    muscleGroup: "Full Body",
    equipment: "Kettlebell",
  },
  { name: "Turkish Get-Up", muscleGroup: "Full Body", equipment: "Kettlebell" },
  { name: "Burpee", muscleGroup: "Full Body", equipment: "Bodyweight" },
  { name: "Man Maker", muscleGroup: "Full Body", equipment: "Dumbbell" },

  // ─── Cardio ───────────────────────────────────────────
  { name: "Treadmill Run", muscleGroup: "Cardio", equipment: "Machine" },
  { name: "Stairmaster", muscleGroup: "Cardio", equipment: "Machine" },
  { name: "Rowing Machine", muscleGroup: "Cardio", equipment: "Machine" },
  { name: "Assault Bike", muscleGroup: "Cardio", equipment: "Machine" },
  { name: "Jump Rope", muscleGroup: "Cardio", equipment: "Other" },
  { name: "Battle Ropes", muscleGroup: "Cardio", equipment: "Other" },
  { name: "Box Jump", muscleGroup: "Cardio", equipment: "Other" },
  { name: "Sled Push", muscleGroup: "Cardio", equipment: "Other" },
];
