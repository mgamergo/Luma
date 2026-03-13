import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { Colors } from "@/constants/theme";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { Ionicons } from "@expo/vector-icons";
import { useQuery } from "convex/react";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useMemo } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function SessionDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const session = useQuery(
    api.workout.sessions.getById,
    id ? { sessionId: id as Id<"workoutSessions"> } : "skip",
  );

  const setLogs = useQuery(
    api.workout.sets.getBySession,
    id ? { sessionId: id as Id<"workoutSessions"> } : "skip",
  );

  const allExercises = useQuery(api.workout.exercises.getAll);

  // Group sets by exercise
  const exerciseGroups = useMemo(() => {
    if (!setLogs || !allExercises) return [];

    const groups: Record<
      string,
      {
        exerciseId: string;
        exerciseName: string;
        muscleGroup: string;
        sets: typeof setLogs;
      }
    > = {};

    for (const set of setLogs) {
      const exId = set.exerciseId as string;
      if (!groups[exId]) {
        const exercise = allExercises.find((e) => e._id === set.exerciseId);
        groups[exId] = {
          exerciseId: exId,
          exerciseName: exercise?.name ?? "Unknown",
          muscleGroup: exercise?.muscleGroup ?? "",
          sets: [],
        };
      }
      groups[exId].sets.push(set);
    }

    return Object.values(groups);
  }, [setLogs, allExercises]);

  const totalVolume = useMemo(() => {
    if (!setLogs) return 0;
    return setLogs.reduce((sum, s) => sum + s.weight * s.reps, 0);
  }, [setLogs]);

  const duration = session?.endedAt
    ? Math.round((session.endedAt - session.startedAt) / 60000)
    : null;

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <ScreenHeader
        title="Session Detail"
        subtitle={
          session
            ? new Date(session.startedAt).toLocaleDateString("en-US", {
                weekday: "long",
                month: "long",
                day: "numeric",
              })
            : undefined
        }
      />

      <ScrollView className="flex-1 px-6">
        {!session ? (
          <View className="bg-surface rounded-2xl p-8 border border-border items-center mt-4">
            <Text className="text-text-secondary">Loading session...</Text>
          </View>
        ) : (
          <>
            {/* Summary cards */}
            <View className="flex-row gap-3 mb-4">
              <View className="flex-1 bg-surface rounded-xl p-4 border border-border">
                <Text className="text-text-muted text-xs">Duration</Text>
                <Text className="text-accent-workout text-xl font-bold mt-1">
                  {duration !== null ? `${duration}m` : "—"}
                </Text>
              </View>
              <View className="flex-1 bg-surface rounded-xl p-4 border border-border">
                <Text className="text-text-muted text-xs">Volume</Text>
                <Text className="text-accent-workout text-xl font-bold mt-1">
                  {totalVolume.toLocaleString()}kg
                </Text>
              </View>
              <View className="flex-1 bg-surface rounded-xl p-4 border border-border">
                <Text className="text-text-muted text-xs">Exercises</Text>
                <Text className="text-accent-workout text-xl font-bold mt-1">
                  {exerciseGroups.length}
                </Text>
              </View>
            </View>

            {/* Time info */}
            <View className="bg-surface rounded-xl p-4 border border-border mb-4">
              <View className="flex-row justify-between mb-1">
                <Text className="text-text-secondary text-sm">Started</Text>
                <Text className="text-text text-sm font-medium">
                  {new Date(session.startedAt).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </Text>
              </View>
              {session.endedAt ? (
                <View className="flex-row justify-between">
                  <Text className="text-text-secondary text-sm">Ended</Text>
                  <Text className="text-text text-sm font-medium">
                    {new Date(session.endedAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </Text>
                </View>
              ) : (
                <Text className="text-warning text-sm">In progress</Text>
              )}
            </View>

            {/* Personal Bests */}
            {session.personalBests && session.personalBests.length > 0 ? (
              <View className="bg-warning/10 rounded-xl p-4 border border-warning/20 mb-4">
                <View className="flex-row items-center mb-2">
                  <Ionicons name="trophy" size={18} color={Colors.warning} />
                  <Text className="text-warning font-bold ml-2">
                    Personal Records!
                  </Text>
                </View>
                {session.personalBests.map((pr, i) => (
                  <Text key={i} className="text-text text-sm ml-7">
                    • {pr}
                  </Text>
                ))}
              </View>
            ) : null}

            {/* Notes */}
            {session.notes ? (
              <View className="bg-surface rounded-xl p-4 border border-border mb-4">
                <Text className="text-text-muted text-xs mb-1">Notes</Text>
                <Text className="text-text text-sm">{session.notes}</Text>
              </View>
            ) : null}

            {/* Exercise groups */}
            <Text className="text-text font-bold text-base mb-3">
              Exercises
            </Text>
            {exerciseGroups.length === 0 ? (
              <View className="bg-surface rounded-xl p-5 border border-border items-center">
                <Text className="text-text-muted text-sm">
                  No sets logged in this session
                </Text>
              </View>
            ) : (
              exerciseGroups.map((group) => (
                <TouchableOpacity
                  key={group.exerciseId}
                  className="bg-surface rounded-xl p-4 mb-3 border border-border"
                  onPress={() =>
                    router.push(`/workout/exercise/${group.exerciseId}` as any)
                  }
                  activeOpacity={0.7}
                >
                  <View className="flex-row justify-between items-center mb-2">
                    <View className="flex-1">
                      <Text className="text-text font-bold text-sm">
                        {group.exerciseName}
                      </Text>
                      <Text className="text-text-muted text-xs">
                        {group.muscleGroup}
                      </Text>
                    </View>
                    <Ionicons
                      name="chevron-forward"
                      size={16}
                      color={Colors.textMuted}
                    />
                  </View>

                  {/* Set table header */}
                  <View className="flex-row py-1 border-b border-border/50">
                    <Text className="text-text-muted text-xs w-8">Set</Text>
                    <Text className="text-text-muted text-xs flex-1">
                      Weight
                    </Text>
                    <Text className="text-text-muted text-xs flex-1">Reps</Text>
                    <Text className="text-text-muted text-xs w-16 text-right">
                      Vol
                    </Text>
                  </View>

                  {group.sets
                    .sort((a, b) => a.loggedAt - b.loggedAt)
                    .map((set, j) => (
                      <View
                        key={j}
                        className="flex-row items-center py-1.5 border-b border-border/20"
                      >
                        <Text className="text-text-muted text-xs w-8">
                          {j + 1}
                        </Text>
                        <Text className="text-text text-sm flex-1">
                          {set.weight}kg
                        </Text>
                        <Text className="text-text text-sm flex-1">
                          {set.reps}
                        </Text>
                        <View className="w-16 flex-row justify-end items-center">
                          <Text className="text-text-secondary text-xs">
                            {(set.weight * set.reps).toLocaleString()}kg
                          </Text>
                          {set.isPersonalBest ? (
                            <Ionicons
                              name="trophy"
                              size={10}
                              color={Colors.warning}
                              style={{ marginLeft: 4 }}
                            />
                          ) : null}
                        </View>
                      </View>
                    ))}

                  {/* Exercise totals */}
                  <View className="flex-row items-center pt-2 mt-1">
                    <Text className="text-text-muted text-xs flex-1">
                      {group.sets.length} sets
                    </Text>
                    <Text className="text-accent-workout text-xs font-bold">
                      {group.sets
                        .reduce((sum, s) => sum + s.weight * s.reps, 0)
                        .toLocaleString()}
                      kg total
                    </Text>
                  </View>
                </TouchableOpacity>
              ))
            )}
          </>
        )}

        <View className="h-8" />
      </ScrollView>
    </SafeAreaView>
  );
}
