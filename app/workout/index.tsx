import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { Colors } from "@/constants/theme";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { Ionicons } from "@expo/vector-icons";
import { useQuery } from "convex/react";
import { useRouter } from "expo-router";
import React, { useMemo } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const LINKS = [
  {
    label: "Templates",
    route: "/workout/templates",
    icon: "clipboard-outline" as const,
  },
  {
    label: "Calendar",
    route: "/workout/calendar",
    icon: "calendar-outline" as const,
  },
  {
    label: "Analytics",
    route: "/workout/analytics",
    icon: "analytics-outline" as const,
  },
  { label: "Tools", route: "/workout/tools", icon: "build-outline" as const },
];

export default function WorkoutDashboard() {
  const router = useRouter();
  const { user } = useCurrentUser();

  const allExercises = useQuery(api.workout.exercises.getAll);

  const recentSessions = useQuery(
    api.workout.sessions.getRecent,
    user?._id ? { userId: user._id, limit: 5 } : "skip",
  );

  // Get recent exercises from set logs
  const setHistory = useQuery(
    api.workout.sets.getRecentExercises,
    user?._id ? { userId: user._id } : "skip",
  );

  // Map exercise IDs to exercise objects for quick display
  const recentExercises = useMemo(() => {
    if (!setHistory || !allExercises) return [];
    const exerciseMap = new Map(allExercises.map((e) => [e._id, e]));
    // setHistory is already deduplicated and sorted by recency from the backend
    return setHistory
      .map((item) => ({
        exercise: exerciseMap.get(item.exerciseId as Id<"exercises">),
        lastWeight: item.lastWeight,
        lastReps: item.lastReps,
        lastDate: item.lastDate,
      }))
      .filter((item) => item.exercise);
  }, [setHistory, allExercises]);

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <ScreenHeader title="Workout" subtitle="Strength training tracker" />

      <ScrollView className="flex-1 px-6">
        {/* Browse Exercises - Primary CTA */}
        <TouchableOpacity
          className="rounded-2xl py-5 items-center mb-6 bg-accent-workout flex-row justify-center gap-2"
          onPress={() => router.push("/workout/library" as any)}
          activeOpacity={0.8}
          style={{
            shadowColor: Colors.accent.workout,
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 12,
            elevation: 6,
          }}
        >
          <Ionicons name="barbell" size={22} color="white" />
          <Text className="font-bold text-lg text-white">Browse Exercises</Text>
        </TouchableOpacity>

        {/* Quick Links */}
        <View className="flex-row gap-3 mb-6">
          {LINKS.map((link) => (
            <TouchableOpacity
              key={link.label}
              className="flex-1 bg-surface rounded-xl p-3 border border-border items-center"
              onPress={() => router.push(link.route as any)}
            >
              <Ionicons name={link.icon} size={20} color="#4ECDC4" />
              <Text className="text-text-secondary text-xs mt-1.5">
                {link.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Recent Exercises */}
        <Text className="text-text font-bold text-base mb-3">
          Recent Exercises
        </Text>
        {recentExercises.length === 0 ? (
          <View className="bg-surface rounded-2xl p-6 border border-border items-center mb-6">
            <Ionicons
              name="barbell-outline"
              size={32}
              color={Colors.textMuted}
            />
            <Text className="text-text-secondary mt-2 text-center">
              No exercises logged yet.{"\n"}Browse the library to get started!
            </Text>
          </View>
        ) : (
          <View className="mb-6">
            {recentExercises.map((item) => (
              <TouchableOpacity
                key={item.exercise!._id}
                className="bg-surface rounded-xl p-4 mb-2 border border-border flex-row items-center"
                onPress={() =>
                  router.push(`/workout/exercise/${item.exercise!._id}` as any)
                }
              >
                <View className="bg-accent-workout/15 rounded-lg w-10 h-10 items-center justify-center mr-3">
                  <Ionicons
                    name="barbell"
                    size={20}
                    color={Colors.accent.workout}
                  />
                </View>
                <View className="flex-1">
                  <Text className="text-text font-bold">
                    {item.exercise!.name}
                  </Text>
                  <Text className="text-text-muted text-xs">
                    {item.exercise!.muscleGroup} · {item.exercise!.equipment}
                  </Text>
                </View>
                <View className="items-end">
                  <Text className="text-accent-workout font-bold text-sm">
                    {item.lastWeight}kg × {item.lastReps}
                  </Text>
                  <Text className="text-text-muted text-[10px]">
                    {new Date(item.lastDate).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Recent Sessions */}
        <Text className="text-text font-bold text-base mb-3">
          Recent Sessions
        </Text>
        {(recentSessions ?? []).length === 0 ? (
          <View className="bg-surface rounded-2xl p-6 border border-border items-center">
            <Text className="text-text-secondary">
              No sessions yet. Log your first exercise!
            </Text>
          </View>
        ) : (
          (recentSessions ?? []).map((session) => (
            <TouchableOpacity
              key={session._id}
              className="bg-surface rounded-xl p-4 mb-2 border border-border"
              onPress={() =>
                router.push(`/workout/session/${session._id}` as any)
              }
            >
              <View className="flex-row justify-between">
                <Text className="text-text font-bold">
                  {new Date(session.startedAt).toLocaleDateString()}
                </Text>
                {session.totalVolume ? (
                  <Text className="text-accent-workout font-bold">
                    {session.totalVolume.toLocaleString()} kg
                  </Text>
                ) : null}
              </View>
              {session.endedAt ? (
                <Text className="text-text-secondary text-xs mt-1">
                  Duration:{" "}
                  {Math.round((session.endedAt - session.startedAt) / 60000)}{" "}
                  min
                </Text>
              ) : null}
            </TouchableOpacity>
          ))
        )}

        <View className="h-8" />
      </ScrollView>
    </SafeAreaView>
  );
}
