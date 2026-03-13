import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { Colors } from "@/constants/theme";
import { api } from "@/convex/_generated/api";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useMutation, useQuery } from "convex/react";
import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import {
    SafeAreaView,
    useSafeAreaInsets,
} from "react-native-safe-area-context";

const GENDERS = ["Male", "Female"];
const ACTIVITY_LEVELS = [
  { label: "Sedentary", value: "sedentary", desc: "Little to no exercise" },
  { label: "Light", value: "light", desc: "1-3 days/week" },
  { label: "Moderate", value: "moderate", desc: "3-5 days/week" },
  { label: "Active", value: "active", desc: "6-7 days/week" },
  {
    label: "Very Active",
    value: "very_active",
    desc: "Athlete / physical job",
  },
];
const FITNESS_GOALS = [
  { label: "Lose Fat", value: "cut", desc: "Caloric deficit" },
  { label: "Maintain", value: "maintain", desc: "Stay at current weight" },
  { label: "Build Muscle", value: "bulk", desc: "Caloric surplus" },
];

// Mifflin-St Jeor + activity multiplier
function calculateMacros(
  heightCm: number,
  weightKg: number,
  age: number,
  gender: string,
  activityLevel: string,
  fitnessGoal: string,
) {
  // BMR
  let bmr: number;
  if (gender === "Male") {
    bmr = 10 * weightKg + 6.25 * heightCm - 5 * age + 5;
  } else {
    bmr = 10 * weightKg + 6.25 * heightCm - 5 * age - 161;
  }

  // Activity multiplier
  const multipliers: Record<string, number> = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    active: 1.725,
    very_active: 1.9,
  };
  const tdee = bmr * (multipliers[activityLevel] ?? 1.55);

  // Goal adjustment
  let calories: number;
  if (fitnessGoal === "cut") calories = tdee - 400;
  else if (fitnessGoal === "bulk") calories = tdee + 300;
  else calories = tdee;

  calories = Math.round(calories);

  // Macro split
  const proteinG = Math.round(weightKg * 2.0); // 2g/kg
  const fatsG = Math.round((calories * 0.25) / 9);
  const carbsG = Math.round((calories - proteinG * 4 - fatsG * 9) / 4);
  const fiberG = Math.round(calories / 1000) * 14; // 14g per 1000 cal

  return { calories, proteinG, carbsG, fatsG, fiberG };
}

export default function MacroTargetsSettings() {
  const { user } = useCurrentUser();
  const insets = useSafeAreaInsets();
  const targets = useQuery(
    api.macro.targets.get,
    user?._id ? { userId: user._id } : "skip",
  );
  const setTargets = useMutation(api.macro.targets.set);

  const [heightCm, setHeightCm] = useState("");
  const [weightKg, setWeightKg] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("Male");
  const [activityLevel, setActivityLevel] = useState("moderate");
  const [fitnessGoal, setFitnessGoal] = useState("maintain");
  const [isSaving, setIsSaving] = useState(false);
  const [loaded, setLoaded] = useState(false);

  // Computed macros
  const computed =
    heightCm && weightKg && age
      ? calculateMacros(
          Number(heightCm),
          Number(weightKg),
          Number(age),
          gender,
          activityLevel,
          fitnessGoal,
        )
      : null;

  // Pre-fill with existing data
  useEffect(() => {
    if (targets && !loaded) {
      setHeightCm(String(targets.heightCm));
      setWeightKg(String(targets.weightKg));
      setAge(String(targets.age));
      setGender(targets.gender);
      setActivityLevel(targets.activityLevel);
      setFitnessGoal(targets.fitnessGoal);
      setLoaded(true);
    }
  }, [targets, loaded]);

  const handleSave = async () => {
    if (!user?._id || !computed) return;
    if (!heightCm || !weightKg || !age) {
      Alert.alert("Missing info", "Please fill in height, weight, and age.");
      return;
    }

    setIsSaving(true);
    try {
      await setTargets({
        userId: user._id,
        heightCm: Number(heightCm),
        weightKg: Number(weightKg),
        age: Number(age),
        gender,
        activityLevel,
        fitnessGoal,
        ...computed,
      });
      Alert.alert("Saved", "Your macro targets have been updated!");
    } catch {
      Alert.alert("Error", "Failed to save targets.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <ScreenHeader
        title="Macro Targets"
        subtitle="Calories & nutrition goals"
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView
          className="flex-1 px-6"
          showsVerticalScrollIndicator={false}
        >
          {/* Body Stats */}
          <Text className="text-text-secondary text-xs uppercase tracking-wider mb-3 mt-2">
            Body Stats
          </Text>
          <View className="bg-surface rounded-2xl border border-border p-4 mb-5">
            <View className="flex-row gap-3 mb-3">
              <View className="flex-1">
                <Text className="text-text-muted text-xs mb-1.5">
                  Height (cm)
                </Text>
                <TextInput
                  className="bg-background rounded-xl px-4 py-3 text-text border border-border"
                  placeholder="175"
                  placeholderTextColor={Colors.textMuted}
                  keyboardType="number-pad"
                  value={heightCm}
                  onChangeText={setHeightCm}
                />
              </View>
              <View className="flex-1">
                <Text className="text-text-muted text-xs mb-1.5">
                  Weight (kg)
                </Text>
                <TextInput
                  className="bg-background rounded-xl px-4 py-3 text-text border border-border"
                  placeholder="75"
                  placeholderTextColor={Colors.textMuted}
                  keyboardType="decimal-pad"
                  value={weightKg}
                  onChangeText={setWeightKg}
                />
              </View>
            </View>
            <View className="flex-row gap-3">
              <View className="flex-1">
                <Text className="text-text-muted text-xs mb-1.5">Age</Text>
                <TextInput
                  className="bg-background rounded-xl px-4 py-3 text-text border border-border"
                  placeholder="25"
                  placeholderTextColor={Colors.textMuted}
                  keyboardType="number-pad"
                  value={age}
                  onChangeText={setAge}
                />
              </View>
              <View className="flex-1">
                <Text className="text-text-muted text-xs mb-1.5">Gender</Text>
                <View className="flex-row gap-2">
                  {GENDERS.map((g) => (
                    <TouchableOpacity
                      key={g}
                      className={`flex-1 rounded-xl py-3 items-center border ${
                        gender === g
                          ? "bg-accent-macro/15 border-accent-macro/50"
                          : "bg-background border-border"
                      }`}
                      onPress={() => setGender(g)}
                    >
                      <Text
                        className={
                          gender === g
                            ? "text-accent-macro font-bold"
                            : "text-text-secondary"
                        }
                      >
                        {g}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </View>
          </View>

          {/* Activity Level */}
          <Text className="text-text-secondary text-xs uppercase tracking-wider mb-3">
            Activity Level
          </Text>
          <View className="bg-surface rounded-2xl border border-border overflow-hidden mb-5">
            {ACTIVITY_LEVELS.map((level, index) => (
              <TouchableOpacity
                key={level.value}
                className={`flex-row items-center px-4 py-3.5 ${
                  index < ACTIVITY_LEVELS.length - 1
                    ? "border-b border-border"
                    : ""
                }`}
                onPress={() => setActivityLevel(level.value)}
              >
                <View
                  className={`w-5 h-5 rounded-full border-2 items-center justify-center mr-3 ${
                    activityLevel === level.value
                      ? "border-accent-macro"
                      : "border-border"
                  }`}
                >
                  {activityLevel === level.value && (
                    <View className="w-2.5 h-2.5 rounded-full bg-accent-macro" />
                  )}
                </View>
                <View className="flex-1">
                  <Text className="text-text text-[15px]">{level.label}</Text>
                  <Text className="text-text-muted text-xs">{level.desc}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>

          {/* Fitness Goal */}
          <Text className="text-text-secondary text-xs uppercase tracking-wider mb-3">
            Goal
          </Text>
          <View className="flex-row gap-3 mb-6">
            {FITNESS_GOALS.map((goal) => (
              <TouchableOpacity
                key={goal.value}
                className={`flex-1 rounded-xl p-4 border items-center ${
                  fitnessGoal === goal.value
                    ? "bg-accent-macro/15 border-accent-macro/50"
                    : "bg-surface border-border"
                }`}
                onPress={() => setFitnessGoal(goal.value)}
              >
                <Text
                  className={`font-bold text-sm ${
                    fitnessGoal === goal.value
                      ? "text-accent-macro"
                      : "text-text"
                  }`}
                >
                  {goal.label}
                </Text>
                <Text className="text-text-muted text-[10px] mt-0.5">
                  {goal.desc}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Computed Preview */}
          {computed ? (
            <View className="bg-surface rounded-2xl border border-border p-5 mb-6">
              <Text className="text-text font-bold text-base mb-3">
                Calculated Targets
              </Text>
              <View className="flex-row justify-between mb-2">
                <Text className="text-text-secondary">Calories</Text>
                <Text className="text-accent-macro font-bold text-lg">
                  {computed.calories} kcal
                </Text>
              </View>
              <View className="h-px bg-border my-2" />
              <View className="flex-row gap-3">
                {[
                  {
                    label: "Protein",
                    value: computed.proteinG,
                    color: "#4ECDC4",
                  },
                  { label: "Carbs", value: computed.carbsG, color: "#FFD93D" },
                  { label: "Fats", value: computed.fatsG, color: "#FF6B6B" },
                  { label: "Fiber", value: computed.fiberG, color: "#8b5cf6" },
                ].map((m) => (
                  <View key={m.label} className="flex-1 items-center">
                    <Text className="text-text-muted text-xs">{m.label}</Text>
                    <Text
                      className="text-text font-bold mt-0.5"
                      style={{ color: m.color }}
                    >
                      {m.value}g
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          ) : null}

          <View className="h-24" />
        </ScrollView>

        {/* Sticky Save Button */}
        <View
          className="px-6 pt-3 border-t border-border bg-background"
          style={{ paddingBottom: Math.max(insets.bottom, 16) + 8 }}
        >
          <TouchableOpacity
            className="bg-accent-macro rounded-2xl py-4 items-center"
            onPress={handleSave}
            disabled={isSaving || !computed}
            activeOpacity={0.85}
            style={{ opacity: computed ? 1 : 0.5 }}
          >
            {isSaving ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text className="text-white font-bold text-lg">Save Targets</Text>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
