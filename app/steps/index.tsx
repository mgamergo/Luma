import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { api } from "@/convex/_generated/api";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useQuery } from "convex/react";
import React from "react";
import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function StepsDashboard() {
  const { user } = useCurrentUser();
  const today = new Date().toISOString().split("T")[0];

  const todaySteps = useQuery(
    api.steps.steps.getToday,
    user?._id ? { userId: user._id, date: today } : "skip",
  );

  const steps = todaySteps?.steps ?? 0;
  const goal = todaySteps?.dailyGoal ?? 10000;
  const progress = Math.min((steps / goal) * 100, 100);

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <ScreenHeader title="Steps" subtitle="Daily step goal" />
      <View className="flex-1 px-6">
        {/* Progress Card */}
        <View className="bg-surface rounded-2xl p-6 border border-border items-center mb-6">
          <Text className="text-accent-steps text-4xl font-bold">
            {steps.toLocaleString()}
          </Text>
          <Text className="text-text-secondary mt-1">
            / {goal.toLocaleString()} steps
          </Text>
          <View className="h-3 bg-border rounded-full mt-4 w-full overflow-hidden">
            <View
              className="h-full rounded-full bg-accent-steps"
              style={{ width: `${progress}%` }}
            />
          </View>
          <Text className="text-text-muted text-xs mt-2">
            {progress.toFixed(0)}% of daily goal
          </Text>
        </View>

        <View className="bg-surface rounded-2xl p-5 border border-border">
          <Text className="text-text font-bold mb-2">Health Connect</Text>
          <Text className="text-text-secondary text-sm">
            Steps are synced from Android Health Connect when the app is opened.
            Make sure Health Connect permissions are granted.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}
