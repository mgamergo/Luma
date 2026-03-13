import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { Colors } from "@/constants/theme";
import { api } from "@/convex/_generated/api";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { Ionicons } from "@expo/vector-icons";
import { useQuery } from "convex/react";
import { useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year: number, month: number) {
  const day = new Date(year, month, 1).getDay();
  return day === 0 ? 6 : day - 1; // Monday = 0
}

function formatDate(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export default function WorkoutCalendar() {
  const router = useRouter();
  const { user } = useCurrentUser();
  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const allSessions = useQuery(
    api.workout.sessions.getAllByUser,
    user?._id ? { userId: user._id } : "skip",
  );

  // Map date string -> sessions for that date
  const sessionsByDate = useMemo(() => {
    const map: Record<string, typeof allSessions> = {};
    if (!allSessions) return map;
    for (const s of allSessions) {
      const d = formatDate(new Date(s.startedAt));
      if (!map[d]) map[d] = [];
      map[d]!.push(s);
    }
    return map;
  }, [allSessions]);

  const daysInMonth = getDaysInMonth(viewYear, viewMonth);
  const firstDay = getFirstDayOfMonth(viewYear, viewMonth);
  const todayStr = formatDate(now);

  const goToPrev = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear(viewYear - 1);
    } else {
      setViewMonth(viewMonth - 1);
    }
    setSelectedDate(null);
  };

  const goToNext = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear(viewYear + 1);
    } else {
      setViewMonth(viewMonth + 1);
    }
    setSelectedDate(null);
  };

  // Count workouts this month
  const monthWorkouts = useMemo(() => {
    if (!allSessions) return 0;
    return allSessions.filter((s) => {
      const d = new Date(s.startedAt);
      return d.getFullYear() === viewYear && d.getMonth() === viewMonth;
    }).length;
  }, [allSessions, viewYear, viewMonth]);

  const selectedSessions = selectedDate
    ? (sessionsByDate[selectedDate] ?? [])
    : [];

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <ScreenHeader title="Calendar" subtitle="Monthly workout history" />

      <ScrollView className="flex-1 px-6">
        {/* Month navigator */}
        <View className="flex-row items-center justify-between mb-5">
          <TouchableOpacity
            onPress={goToPrev}
            className="w-10 h-10 rounded-xl bg-surface items-center justify-center border border-border"
          >
            <Ionicons
              name="chevron-back"
              size={18}
              color={Colors.textSecondary}
            />
          </TouchableOpacity>
          <View className="items-center">
            <Text className="text-text font-bold text-lg">
              {MONTHS[viewMonth]} {viewYear}
            </Text>
            <Text className="text-accent-workout text-xs font-bold mt-0.5">
              {monthWorkouts} workout{monthWorkouts !== 1 ? "s" : ""}
            </Text>
          </View>
          <TouchableOpacity
            onPress={goToNext}
            className="w-10 h-10 rounded-xl bg-surface items-center justify-center border border-border"
          >
            <Ionicons
              name="chevron-forward"
              size={18}
              color={Colors.textSecondary}
            />
          </TouchableOpacity>
        </View>

        {/* Day headers */}
        <View className="flex-row mb-2">
          {DAYS.map((d) => (
            <View key={d} className="flex-1 items-center">
              <Text className="text-text-muted text-xs font-bold">{d}</Text>
            </View>
          ))}
        </View>

        {/* Calendar grid */}
        <View className="flex-row flex-wrap mb-6">
          {/* Empty cells for offset */}
          {Array.from({ length: firstDay }).map((_, i) => (
            <View
              key={`empty-${i}`}
              className="w-[14.28%] aspect-square p-0.5"
            />
          ))}
          {/* Day cells */}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const day = i + 1;
            const dateStr = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
            const hasWorkout = !!sessionsByDate[dateStr]?.length;
            const isToday = dateStr === todayStr;
            const isSelected = dateStr === selectedDate;
            const workoutCount = sessionsByDate[dateStr]?.length ?? 0;

            return (
              <TouchableOpacity
                key={day}
                className="w-[14.28%] aspect-square p-0.5"
                onPress={() => setSelectedDate(isSelected ? null : dateStr)}
                activeOpacity={0.7}
              >
                <View
                  className={`flex-1 rounded-xl items-center justify-center ${
                    isSelected
                      ? "bg-accent-workout/25 border-2 border-accent-workout"
                      : hasWorkout
                        ? "bg-accent-workout/10 border border-accent-workout/30"
                        : isToday
                          ? "bg-surface border border-primary/40"
                          : ""
                  }`}
                >
                  <Text
                    className={`text-sm font-medium ${
                      isSelected
                        ? "text-accent-workout"
                        : hasWorkout
                          ? "text-accent-workout"
                          : isToday
                            ? "text-primary"
                            : "text-text"
                    }`}
                  >
                    {day}
                  </Text>
                  {hasWorkout ? (
                    <View className="flex-row gap-0.5 mt-0.5">
                      {Array.from({ length: Math.min(workoutCount, 3) }).map(
                        (_, j) => (
                          <View
                            key={j}
                            className="w-1 h-1 rounded-full bg-accent-workout"
                          />
                        ),
                      )}
                    </View>
                  ) : null}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Selected date sessions */}
        {selectedDate ? (
          <View className="mb-8">
            <Text className="text-text-secondary text-sm font-bold mb-3">
              {new Date(selectedDate + "T00:00:00").toLocaleDateString(
                "en-US",
                {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                },
              )}
            </Text>
            {selectedSessions.length === 0 ? (
              <View className="bg-surface rounded-xl p-5 border border-border items-center">
                <Text className="text-text-muted text-sm">
                  No workouts on this day
                </Text>
              </View>
            ) : (
              selectedSessions.map((s) => (
                <TouchableOpacity
                  key={s._id}
                  className="bg-surface rounded-xl p-4 mb-2 border border-border"
                  onPress={() =>
                    router.push(`/workout/session/${s._id}` as any)
                  }
                >
                  <View className="flex-row justify-between items-center">
                    <View className="flex-row items-center">
                      <Ionicons
                        name="barbell-outline"
                        size={18}
                        color={Colors.accent.workout}
                      />
                      <Text className="text-text font-bold ml-2">
                        {new Date(s.startedAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </Text>
                    </View>
                    {s.totalVolume ? (
                      <Text className="text-accent-workout font-bold text-sm">
                        {s.totalVolume.toLocaleString()} kg
                      </Text>
                    ) : null}
                  </View>
                  {s.endedAt ? (
                    <Text className="text-text-muted text-xs mt-1">
                      {Math.round((s.endedAt - s.startedAt) / 60000)} min
                    </Text>
                  ) : (
                    <Text className="text-warning text-xs mt-1">
                      In progress
                    </Text>
                  )}
                  {s.personalBests && s.personalBests.length > 0 ? (
                    <View className="flex-row items-center mt-1.5">
                      <Ionicons
                        name="trophy"
                        size={12}
                        color={Colors.warning}
                      />
                      <Text className="text-warning text-xs ml-1">
                        {s.personalBests.length} PR
                        {s.personalBests.length > 1 ? "s" : ""}
                      </Text>
                    </View>
                  ) : null}
                </TouchableOpacity>
              ))
            )}
          </View>
        ) : null}

        <View className="h-8" />
      </ScrollView>
    </SafeAreaView>
  );
}
