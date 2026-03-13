import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { api } from "@/convex/_generated/api";
import { Colors } from "@/constants/theme";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { Ionicons } from "@expo/vector-icons";
import { useMutation, useQuery } from "convex/react";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const MEAL_TYPES = ["Breakfast", "Lunch", "Dinner", "Snack"];

export default function MacroDashboard() {
  const router = useRouter();
  const { user } = useCurrentUser();
  const [showForm, setShowForm] = useState(false);

  const [name, setName] = useState("");
  const [mealType, setMealType] = useState("Lunch");
  const [calories, setCalories] = useState("");
  const [proteinG, setProteinG] = useState("");
  const [carbsG, setCarbsG] = useState("");
  const [fatsG, setFatsG] = useState("");
  const [fiberG, setFiberG] = useState("");

  const targets = useQuery(
    api.macro.targets.get,
    user?._id ? { userId: user._id } : "skip",
  );
  const meals = useQuery(
    api.macro.meals.getTodaysMeals,
    user?._id ? { userId: user._id } : "skip",
  );

  const logMeal = useMutation(api.macro.meals.logMeal);
  const deleteMeal = useMutation(api.macro.meals.deleteMeal);

  const totals = (meals ?? []).reduce(
    (acc, meal) => ({
      calories: acc.calories + meal.calories,
      protein: acc.protein + meal.proteinG,
      carbs: acc.carbs + meal.carbsG,
      fats: acc.fats + meal.fatsG,
      fiber: acc.fiber + meal.fiberG,
    }),
    { calories: 0, protein: 0, carbs: 0, fats: 0, fiber: 0 },
  );

  const resetForm = () => {
    setName("");
    setMealType("Lunch");
    setCalories("");
    setProteinG("");
    setCarbsG("");
    setFatsG("");
    setFiberG("");
  };

  const handleLogMeal = async () => {
    if (!user?._id || !name.trim()) {
      Alert.alert("Error", "Please enter a meal name");
      return;
    }
    try {
      await logMeal({
        userId: user._id,
        name: name.trim(),
        mealType: mealType.toLowerCase(),
        calories: Number(calories) || 0,
        proteinG: Number(proteinG) || 0,
        carbsG: Number(carbsG) || 0,
        fatsG: Number(fatsG) || 0,
        fiberG: Number(fiberG) || 0,
        source: "manual",
      });
      setShowForm(false);
      resetForm();
    } catch {
      Alert.alert("Error", "Failed to log meal");
    }
  };

  const handleDeleteMeal = (mealId: any) => {
    Alert.alert("Delete Meal", "Remove this meal entry?", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => deleteMeal({ mealId }) },
    ]);
  };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <ScreenHeader
        title="Macros"
        subtitle="Today's nutrition"
        rightAction={
          <TouchableOpacity
            onPress={() => router.push("/macro/history" as any)}
            className="bg-surface px-4 py-2 rounded-xl border border-border"
          >
            <Text className="text-text-secondary text-sm">History</Text>
          </TouchableOpacity>
        }
      />

      <ScrollView className="flex-1 px-6">
        {/* Calorie Summary */}
        <View className="bg-surface rounded-2xl p-5 mb-4 border border-border">
          <Text className="text-text-secondary text-sm mb-2">Calories</Text>
          <View className="flex-row items-end gap-1">
            <Text className="text-accent-macro text-3xl font-bold">
              {totals.calories}
            </Text>
            <Text className="text-text-secondary text-base mb-1">
              / {targets?.calories ?? "—"}
            </Text>
          </View>
          <View className="h-2 bg-border rounded-full mt-3 overflow-hidden">
            <View
              className="h-full rounded-full bg-accent-macro"
              style={{
                width: `${Math.min((totals.calories / (targets?.calories ?? 2000)) * 100, 100)}%`,
              }}
            />
          </View>
        </View>

        {/* Macro Breakdown */}
        <View className="flex-row gap-3 mb-6">
          {[
            { label: "Protein", value: totals.protein, target: targets?.proteinG, color: "#4ECDC4" },
            { label: "Carbs", value: totals.carbs, target: targets?.carbsG, color: "#FFD93D" },
            { label: "Fats", value: totals.fats, target: targets?.fatsG, color: "#FF6B6B" },
          ].map((macro) => (
            <View key={macro.label} className="flex-1 bg-surface rounded-xl p-4 border border-border">
              <Text className="text-text-secondary text-xs">{macro.label}</Text>
              <Text className="text-text font-bold text-lg mt-1">{macro.value}g</Text>
              <Text className="text-text-muted text-xs">/ {macro.target ?? "—"}g</Text>
            </View>
          ))}
        </View>

        {/* Today's Meals */}
        <Text className="text-text font-bold text-base mb-3">Today's Meals</Text>
        {(meals ?? []).length === 0 ? (
          <View className="bg-surface rounded-2xl p-6 border border-border items-center">
            <Text className="text-text-secondary">No meals logged yet</Text>
          </View>
        ) : (
          (meals ?? []).map((meal) => (
            <TouchableOpacity
              key={meal._id}
              className="bg-surface rounded-xl p-4 mb-2 border border-border"
              onPress={() => handleDeleteMeal(meal._id)}
              activeOpacity={0.7}
            >
              <View className="flex-row justify-between">
                <Text className="text-text font-bold">{meal.name}</Text>
                <Text className="text-accent-macro font-bold">{meal.calories} cal</Text>
              </View>
              <Text className="text-text-secondary text-xs mt-1">
                P: {meal.proteinG}g · C: {meal.carbsG}g · F: {meal.fatsG}g · Fiber: {meal.fiberG}g
              </Text>
            </TouchableOpacity>
          ))
        )}

        <TouchableOpacity
          className="bg-accent-macro/20 border border-accent-macro/30 rounded-2xl py-4 items-center mt-4 mb-8"
          activeOpacity={0.7}
          onPress={() => setShowForm(true)}
        >
          <Text className="text-accent-macro font-bold text-base">+ Log a Meal</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Log Meal Modal */}
      <Modal visible={showForm} animationType="slide" transparent onRequestClose={() => setShowForm(false)}>
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} className="flex-1 justify-end">
          <TouchableOpacity className="flex-1" activeOpacity={1} onPress={() => setShowForm(false)} />
          <View className="bg-surface rounded-t-3xl border-t border-border px-6 pt-6 pb-10">
            <View className="flex-row justify-between items-center mb-6">
              <Text className="text-text text-lg font-bold">Log a Meal</Text>
              <TouchableOpacity onPress={() => setShowForm(false)}>
                <Ionicons name="close" size={24} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <TextInput
              placeholder="Meal name (e.g. Chicken rice)"
              placeholderTextColor={Colors.textMuted}
              value={name}
              onChangeText={setName}
              className="bg-background text-text rounded-xl px-4 py-3 mb-3 border border-border"
            />

            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-3">
              {MEAL_TYPES.map((type) => (
                <TouchableOpacity
                  key={type}
                  onPress={() => setMealType(type)}
                  className={`px-4 py-2 rounded-lg mr-2 border ${
                    mealType === type ? "bg-accent-macro/20 border-accent-macro/50" : "bg-background border-border"
                  }`}
                >
                  <Text className={`text-sm font-medium ${mealType === type ? "text-accent-macro" : "text-text-secondary"}`}>
                    {type}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <View className="flex-row gap-2 mb-3">
              <TextInput placeholder="Calories" placeholderTextColor={Colors.textMuted} value={calories} onChangeText={setCalories} keyboardType="numeric" className="flex-1 bg-background text-text rounded-xl px-4 py-3 border border-border" />
              <TextInput placeholder="Protein (g)" placeholderTextColor={Colors.textMuted} value={proteinG} onChangeText={setProteinG} keyboardType="numeric" className="flex-1 bg-background text-text rounded-xl px-4 py-3 border border-border" />
            </View>

            <View className="flex-row gap-2 mb-5">
              <TextInput placeholder="Carbs (g)" placeholderTextColor={Colors.textMuted} value={carbsG} onChangeText={setCarbsG} keyboardType="numeric" className="flex-1 bg-background text-text rounded-xl px-4 py-3 border border-border" />
              <TextInput placeholder="Fats (g)" placeholderTextColor={Colors.textMuted} value={fatsG} onChangeText={setFatsG} keyboardType="numeric" className="flex-1 bg-background text-text rounded-xl px-4 py-3 border border-border" />
              <TextInput placeholder="Fiber (g)" placeholderTextColor={Colors.textMuted} value={fiberG} onChangeText={setFiberG} keyboardType="numeric" className="flex-1 bg-background text-text rounded-xl px-4 py-3 border border-border" />
            </View>

            <TouchableOpacity onPress={handleLogMeal} className="bg-accent-macro rounded-xl py-4 items-center" activeOpacity={0.8}>
              <Text className="text-white font-bold text-base">Log Meal</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}
