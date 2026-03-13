import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { Colors } from "@/constants/theme";
import { api } from "@/convex/_generated/api";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { Ionicons } from "@expo/vector-icons";
import { useQuery } from "convex/react";
import React, { useMemo } from "react";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

function formatDuration(ms: number) {
  const mins = Math.round(ms / 60000);
  if (mins < 60) return `${mins}m`;
  return `${Math.floor(mins / 60)}h ${mins % 60}m`;
}

export default function WorkoutAnalytics() {
  const { user } = useCurrentUser();
  const allSessions = useQuery(
    api.workout.sessions.getAllByUser,
    user?._id ? { userId: user._id } : "skip",
  );

  const stats = useMemo(() => {
    if (!allSessions || allSessions.length === 0) return null;

    const completed = allSessions.filter((s) => s.endedAt);
    const now = Date.now();
    const weekAgo = now - 7 * 24 * 60 * 60 * 1000;
    const monthAgo = now - 30 * 24 * 60 * 60 * 1000;

    const thisWeek = completed.filter((s) => s.startedAt >= weekAgo);
    const thisMonth = completed.filter((s) => s.startedAt >= monthAgo);

    const totalVolume = completed.reduce(
      (sum, s) => sum + (s.totalVolume ?? 0),
      0,
    );
    const weekVolume = thisWeek.reduce(
      (sum, s) => sum + (s.totalVolume ?? 0),
      0,
    );
    const monthVolume = thisMonth.reduce(
      (sum, s) => sum + (s.totalVolume ?? 0),
      0,
    );

    const totalDuration = completed.reduce(
      (sum, s) => sum + (s.endedAt! - s.startedAt),
      0,
    );
    const avgDuration =
      completed.length > 0 ? totalDuration / completed.length : 0;

    // Weekly frequency (last 4 weeks)
    const fourWeeksAgo = now - 28 * 24 * 60 * 60 * 1000;
    const last4Weeks = completed.filter((s) => s.startedAt >= fourWeeksAgo);
    const avgPerWeek = last4Weeks.length / 4;

    // Streak calculation
    let streak = 0;
    const dates = new Set(
      completed.map((s) => new Date(s.startedAt).toISOString().split("T")[0]),
    );
    const today = new Date();
    for (let i = 0; i < 365; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split("T")[0];
      if (dates.has(dateStr)) {
        streak++;
      } else if (i > 0) {
        break;
      }
    }

    // Volume per day (last 7 days) for bar chart
    const weeklyBars: { label: string; value: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split("T")[0];
      const dayLabel = d.toLocaleDateString("en-US", { weekday: "short" });
      const daySessions = completed.filter(
        (s) => new Date(s.startedAt).toISOString().split("T")[0] === dateStr,
      );
      const vol = daySessions.reduce((sum, s) => sum + (s.totalVolume ?? 0), 0);
      weeklyBars.push({ label: dayLabel, value: vol });
    }
    const maxBar = Math.max(...weeklyBars.map((b) => b.value), 1);

    // Total PRs
    const totalPRs = completed.reduce(
      (sum, s) => sum + (s.personalBests?.length ?? 0),
      0,
    );

    return {
      total: completed.length,
      thisWeek: thisWeek.length,
      thisMonth: thisMonth.length,
      totalVolume,
      weekVolume,
      monthVolume,
      avgDuration,
      avgPerWeek,
      streak,
      weeklyBars,
      maxBar,
      totalPRs,
    };
  }, [allSessions]);

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <ScreenHeader title="Analytics" subtitle="Progress charts and trends" />

      <ScrollView className="flex-1 px-6">
        {!stats ? (
          <View className="bg-surface rounded-2xl p-8 border border-border items-center mt-4">
            <Ionicons
              name="analytics-outline"
              size={40}
              color={Colors.textMuted}
            />
            <Text className="text-text-secondary mt-3 text-center">
              Complete some workouts to see your analytics!
            </Text>
          </View>
        ) : (
          <>
            {/* Overview cards */}
            <View className="flex-row gap-3 mb-4">
              <View className="flex-1 bg-surface rounded-xl p-4 border border-border">
                <Text className="text-text-muted text-xs">This Week</Text>
                <Text className="text-accent-workout text-2xl font-bold mt-1">
                  {stats.thisWeek}
                </Text>
                <Text className="text-text-secondary text-xs">workouts</Text>
              </View>
              <View className="flex-1 bg-surface rounded-xl p-4 border border-border">
                <Text className="text-text-muted text-xs">Avg / Week</Text>
                <Text className="text-accent-workout text-2xl font-bold mt-1">
                  {stats.avgPerWeek.toFixed(1)}
                </Text>
                <Text className="text-text-secondary text-xs">sessions</Text>
              </View>
              <View className="flex-1 bg-surface rounded-xl p-4 border border-border">
                <Text className="text-text-muted text-xs">Streak</Text>
                <Text className="text-warning text-2xl font-bold mt-1">
                  {stats.streak}
                </Text>
                <Text className="text-text-secondary text-xs">days</Text>
              </View>
            </View>

            {/* Volume stats */}
            <View className="bg-surface rounded-2xl p-5 border border-border mb-4">
              <Text className="text-text font-bold text-base mb-3">
                Volume Overview
              </Text>
              <View className="flex-row justify-between mb-2">
                <Text className="text-text-secondary text-sm">This week</Text>
                <Text className="text-text font-bold">
                  {stats.weekVolume.toLocaleString()} kg
                </Text>
              </View>
              <View className="flex-row justify-between mb-2">
                <Text className="text-text-secondary text-sm">This month</Text>
                <Text className="text-text font-bold">
                  {stats.monthVolume.toLocaleString()} kg
                </Text>
              </View>
              <View className="flex-row justify-between mb-2">
                <Text className="text-text-secondary text-sm">All time</Text>
                <Text className="text-text font-bold">
                  {stats.totalVolume.toLocaleString()} kg
                </Text>
              </View>
              <View className="flex-row justify-between">
                <Text className="text-text-secondary text-sm">
                  Avg duration
                </Text>
                <Text className="text-text font-bold">
                  {formatDuration(stats.avgDuration)}
                </Text>
              </View>
            </View>

            {/* Weekly volume bar chart */}
            <View className="bg-surface rounded-2xl p-5 border border-border mb-4">
              <Text className="text-text font-bold text-base mb-4">
                Volume · Last 7 Days
              </Text>
              <View className="flex-row items-end justify-between h-32">
                {stats.weeklyBars.map((bar, i) => (
                  <View key={i} className="flex-1 items-center">
                    <View
                      className="w-6 rounded-t-md"
                      style={{
                        height: `${Math.max((bar.value / stats.maxBar) * 100, 4)}%`,
                        backgroundColor:
                          bar.value > 0 ? Colors.accent.workout : Colors.border,
                      }}
                    />
                    <Text className="text-text-muted text-[10px] mt-1.5">
                      {bar.label}
                    </Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Summary stats */}
            <View className="flex-row gap-3 mb-8">
              <View className="flex-1 bg-surface rounded-xl p-4 border border-border items-center">
                <Ionicons
                  name="barbell-outline"
                  size={22}
                  color={Colors.accent.workout}
                />
                <Text className="text-text font-bold text-lg mt-2">
                  {stats.total}
                </Text>
                <Text className="text-text-muted text-xs">Total Workouts</Text>
              </View>
              <View className="flex-1 bg-surface rounded-xl p-4 border border-border items-center">
                <Ionicons
                  name="trophy-outline"
                  size={22}
                  color={Colors.warning}
                />
                <Text className="text-text font-bold text-lg mt-2">
                  {stats.totalPRs}
                </Text>
                <Text className="text-text-muted text-xs">Personal Bests</Text>
              </View>
            </View>
          </>
        )}

        <View className="h-8" />
      </ScrollView>
    </SafeAreaView>
  );
}
