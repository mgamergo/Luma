import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { api } from "@/convex/_generated/api";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useQuery } from "convex/react";
import React from "react";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function MacroHistory() {
  const { user } = useCurrentUser();

  const now = Date.now();
  const weekAgo = now - 7 * 24 * 60 * 60 * 1000;

  const meals = useQuery(
    api.macro.meals.getMealsByDateRange,
    user?._id ? { userId: user._id, startDate: weekAgo, endDate: now } : "skip",
  );

  const grouped = (meals ?? []).reduce<Record<string, typeof meals>>((acc, meal) => {
    if (!meal) return acc;
    const day = new Date(meal.loggedAt).toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
    if (!acc[day]) acc[day] = [];
    acc[day]!.push(meal);
    return acc;
  }, {});

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <ScreenHeader title="Meal History" subtitle="Past 7 days" />
      <ScrollView className="flex-1 px-6">
        {Object.keys(grouped).length === 0 ? (
          <View className="bg-surface rounded-2xl p-6 border border-border items-center">
            <Text className="text-text-secondary">No meals logged in the past week</Text>
          </View>
        ) : (
          Object.entries(grouped).map(([day, dayMeals]) => (
            <View key={day} className="mb-5">
              <Text className="text-text font-bold text-base mb-2">{day}</Text>
              {(dayMeals ?? []).map((meal) => (
                <View key={meal._id} className="bg-surface rounded-xl p-4 mb-2 border border-border">
                  <View className="flex-row justify-between">
                    <Text className="text-text font-bold">{meal.name}</Text>
                    <Text className="text-accent-macro font-bold">{meal.calories} cal</Text>
                  </View>
                  <Text className="text-text-secondary text-xs mt-1">
                    P: {meal.proteinG}g · C: {meal.carbsG}g · F: {meal.fatsG}g
                  </Text>
                </View>
              ))}
            </View>
          ))
        )}
        <View className="h-8" />
      </ScrollView>
    </SafeAreaView>
  );
}
