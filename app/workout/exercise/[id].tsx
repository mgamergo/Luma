import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { Colors } from "@/constants/theme";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { calculate1RM } from "@/lib/oneRM";
import { Ionicons } from "@expo/vector-icons";
import { useMutation, useQuery } from "convex/react";
import { useLocalSearchParams } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import {
    ActivityIndicator,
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
import {
    SafeAreaView,
    useSafeAreaInsets,
} from "react-native-safe-area-context";

type SetRow = { weight: string; reps: string };

export default function ExerciseDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useCurrentUser();
  const insets = useSafeAreaInsets();

  const exercise = useQuery(
    api.workout.exercises.getById,
    id ? { exerciseId: id as Id<"exercises"> } : "skip",
  );

  const setHistory = useQuery(
    api.workout.sets.getExerciseHistory,
    user?._id && id
      ? { userId: user._id, exerciseId: id as Id<"exercises"> }
      : "skip",
  );

  const quickLog = useMutation(api.workout.sets.quickLog);

  const [showLogModal, setShowLogModal] = useState(false);
  const [sets, setSets] = useState<SetRow[]>([
    { weight: "", reps: "" },
    { weight: "", reps: "" },
    { weight: "", reps: "" },
  ]);
  const [isSaving, setIsSaving] = useState(false);

  // Pre-fill with last session's values when modal opens
  useEffect(() => {
    if (showLogModal && setHistory && setHistory.length > 0) {
      // Get the most recent session's sets
      const sorted = [...setHistory].sort((a, b) => b.loggedAt - a.loggedAt);
      const latestDate = new Date(sorted[0].loggedAt)
        .toISOString()
        .split("T")[0];
      const latestSets = sorted.filter(
        (s) => new Date(s.loggedAt).toISOString().split("T")[0] === latestDate,
      );

      if (latestSets.length > 0) {
        const prefilled: SetRow[] = latestSets.map((s) => ({
          weight: String(s.weight),
          reps: String(s.reps),
        }));
        setSets(prefilled);
      }
    }
  }, [showLogModal, setHistory]);

  const updateSet = (index: number, field: keyof SetRow, value: string) => {
    setSets((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: value };
      return copy;
    });
  };

  const addSetRow = () => {
    const last = sets[sets.length - 1];
    setSets((prev) => [
      ...prev,
      { weight: last?.weight ?? "", reps: last?.reps ?? "" },
    ]);
  };

  const removeSetRow = (index: number) => {
    if (sets.length <= 1) return;
    setSets((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    if (!user?._id || !id) return;

    const validSets = sets
      .filter((s) => s.weight && s.reps)
      .map((s) => ({
        weight: parseFloat(s.weight),
        reps: parseInt(s.reps, 10),
      }))
      .filter((s) => s.weight > 0 && s.reps > 0);

    if (validSets.length === 0) {
      Alert.alert("No sets", "Enter at least one set with weight and reps.");
      return;
    }

    setIsSaving(true);
    try {
      await quickLog({
        userId: user._id,
        exerciseId: id as Id<"exercises">,
        sets: validSets,
      });
      setShowLogModal(false);
      setSets([
        { weight: "", reps: "" },
        { weight: "", reps: "" },
        { weight: "", reps: "" },
      ]);
    } catch (e) {
      Alert.alert("Error", "Failed to log sets. Try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const stats = useMemo(() => {
    if (!setHistory || setHistory.length === 0) return null;

    const sorted = [...setHistory].sort((a, b) => a.loggedAt - b.loggedAt);

    // Best set (max weight)
    const bestWeight = sorted.reduce((best, s) =>
      s.weight > best.weight ? s : best,
    );

    // Max volume single set
    const bestVolume = sorted.reduce((best, s) =>
      s.weight * s.reps > best.weight * best.reps ? s : best,
    );

    // Estimated 1RM
    const est1RM = sorted.reduce((max, s) => {
      const orm = calculate1RM(s.weight, s.reps);
      return orm > max ? orm : max;
    }, 0);

    // Total sets
    const totalSets = sorted.length;

    // Total volume
    const totalVolume = sorted.reduce((sum, s) => sum + s.weight * s.reps, 0);

    // Group by session date
    const bySession: Record<string, typeof sorted> = {};
    for (const s of sorted) {
      const dateKey = new Date(s.loggedAt).toISOString().split("T")[0];
      if (!bySession[dateKey]) bySession[dateKey] = [];
      bySession[dateKey].push(s);
    }

    // Max weight over time (last 10 sessions)
    const sessionDates = Object.keys(bySession).sort().slice(-10);
    const progressData = sessionDates.map((date) => {
      const sets = bySession[date];
      const maxW = Math.max(...sets.map((s) => s.weight));
      return { date, maxWeight: maxW };
    });
    const maxProgressWeight = Math.max(
      ...progressData.map((d) => d.maxWeight),
      1,
    );

    return {
      bestWeight,
      bestVolume,
      est1RM,
      totalSets,
      totalVolume,
      progressData,
      maxProgressWeight,
      recentSessions: Object.entries(bySession)
        .sort(([a], [b]) => b.localeCompare(a))
        .slice(0, 10),
    };
  }, [setHistory]);

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <ScreenHeader
        title={exercise?.name ?? "Exercise"}
        subtitle={
          exercise
            ? `${exercise.muscleGroup} · ${exercise.equipment}`
            : undefined
        }
      />

      <ScrollView className="flex-1 px-6">
        {!stats ? (
          <View className="bg-surface rounded-2xl p-8 border border-border items-center mt-4">
            <Ionicons
              name="barbell-outline"
              size={40}
              color={Colors.textMuted}
            />
            <Text className="text-text-secondary mt-3 text-center">
              No history for this exercise yet.{"\n"}Start logging sets!
            </Text>
          </View>
        ) : (
          <>
            {/* Stats cards */}
            <View className="flex-row gap-3 mb-4">
              <View className="flex-1 bg-surface rounded-xl p-4 border border-border">
                <Text className="text-text-muted text-xs">Best Weight</Text>
                <Text className="text-accent-workout text-xl font-bold mt-1">
                  {stats.bestWeight.weight}kg
                </Text>
                <Text className="text-text-secondary text-xs">
                  × {stats.bestWeight.reps} reps
                </Text>
              </View>
              <View className="flex-1 bg-surface rounded-xl p-4 border border-border">
                <Text className="text-text-muted text-xs">Est. 1RM</Text>
                <Text className="text-accent-workout text-xl font-bold mt-1">
                  {stats.est1RM}kg
                </Text>
                <Text className="text-text-secondary text-xs">
                  Epley formula
                </Text>
              </View>
            </View>

            <View className="flex-row gap-3 mb-4">
              <View className="flex-1 bg-surface rounded-xl p-4 border border-border">
                <Text className="text-text-muted text-xs">Total Sets</Text>
                <Text className="text-text text-xl font-bold mt-1">
                  {stats.totalSets}
                </Text>
              </View>
              <View className="flex-1 bg-surface rounded-xl p-4 border border-border">
                <Text className="text-text-muted text-xs">Total Volume</Text>
                <Text className="text-text text-xl font-bold mt-1">
                  {stats.totalVolume.toLocaleString()}kg
                </Text>
              </View>
            </View>

            {/* Progress chart */}
            {stats.progressData.length > 1 ? (
              <View className="bg-surface rounded-2xl p-5 border border-border mb-4">
                <Text className="text-text font-bold text-base mb-4">
                  Max Weight Progress
                </Text>
                <View className="flex-row items-end justify-between h-28">
                  {stats.progressData.map((d, i) => (
                    <View key={i} className="flex-1 items-center">
                      <Text className="text-accent-workout text-[9px] mb-1 font-bold">
                        {d.maxWeight}
                      </Text>
                      <View
                        className="w-5 rounded-t-md"
                        style={{
                          height: `${Math.max((d.maxWeight / stats.maxProgressWeight) * 100, 8)}%`,
                          backgroundColor: Colors.accent.workout,
                        }}
                      />
                      <Text className="text-text-muted text-[8px] mt-1">
                        {new Date(d.date).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                        })}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            ) : null}

            {/* Recent sessions */}
            <Text className="text-text font-bold text-base mb-3">
              Recent History
            </Text>
            {stats.recentSessions.map(([date, sets]) => (
              <View
                key={date}
                className="bg-surface rounded-xl p-4 mb-2 border border-border"
              >
                <Text className="text-text-secondary text-xs font-bold mb-2">
                  {new Date(date + "T00:00:00").toLocaleDateString("en-US", {
                    weekday: "short",
                    month: "short",
                    day: "numeric",
                  })}
                </Text>
                {sets.map((set, j) => (
                  <View
                    key={j}
                    className="flex-row items-center py-1 border-b border-border/30 last:border-b-0"
                  >
                    <Text className="text-text-muted text-xs w-6">
                      {j + 1}.
                    </Text>
                    <Text className="text-text text-sm flex-1">
                      {set.weight}kg × {set.reps}
                    </Text>
                    {set.isPersonalBest ? (
                      <View className="flex-row items-center">
                        <Ionicons
                          name="trophy"
                          size={12}
                          color={Colors.warning}
                        />
                        <Text className="text-warning text-[10px] ml-0.5">
                          PR
                        </Text>
                      </View>
                    ) : null}
                  </View>
                ))}
              </View>
            ))}
          </>
        )}

        <View style={{ height: Math.max(insets.bottom, 16) + 80 }} />
      </ScrollView>

      {/* Floating Log Button */}
      <TouchableOpacity
        className="absolute right-6 left-6 bg-accent-workout rounded-2xl py-4 items-center flex-row justify-center gap-2"
        style={{
          bottom: Math.max(insets.bottom, 16) + 16,
          shadowColor: Colors.accent.workout,
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.4,
          shadowRadius: 12,
          elevation: 8,
        }}
        onPress={() => setShowLogModal(true)}
        activeOpacity={0.85}
      >
        <Ionicons name="add-circle" size={22} color="white" />
        <Text className="text-white font-bold text-lg">Log Sets</Text>
      </TouchableOpacity>

      {/* Log Modal */}
      <Modal
        visible={showLogModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowLogModal(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          className="flex-1 justify-end"
        >
          <TouchableOpacity
            className="flex-1"
            activeOpacity={1}
            onPress={() => setShowLogModal(false)}
          />
          <View className="bg-surface rounded-t-3xl border-t border-border px-6 pt-5 pb-10">
            {/* Handle */}
            <View className="w-10 h-1 bg-border rounded-full self-center mb-4" />

            <Text className="text-text font-bold text-xl mb-1">
              Log {exercise?.name ?? "Exercise"}
            </Text>
            <Text className="text-text-muted text-sm mb-5">
              {new Date().toLocaleDateString("en-US", {
                weekday: "long",
                month: "long",
                day: "numeric",
              })}
            </Text>

            {/* Column headers */}
            <View className="flex-row items-center mb-2 px-1">
              <Text className="text-text-muted text-xs w-8">Set</Text>
              <Text className="text-text-muted text-xs flex-1 text-center">
                Weight (kg)
              </Text>
              <Text className="text-text-muted text-xs flex-1 text-center">
                Reps
              </Text>
              <View className="w-8" />
            </View>

            <ScrollView
              style={{ maxHeight: 280 }}
              showsVerticalScrollIndicator={false}
            >
              {sets.map((set, i) => (
                <View key={i} className="flex-row items-center mb-2">
                  <Text className="text-text-secondary font-bold w-8">
                    {i + 1}
                  </Text>
                  <TextInput
                    className="flex-1 bg-background rounded-xl px-4 py-3 text-text text-center text-base mr-2 border border-border"
                    placeholder="0"
                    placeholderTextColor={Colors.textMuted}
                    keyboardType="decimal-pad"
                    value={set.weight}
                    onChangeText={(v) => updateSet(i, "weight", v)}
                  />
                  <TextInput
                    className="flex-1 bg-background rounded-xl px-4 py-3 text-text text-center text-base mr-2 border border-border"
                    placeholder="0"
                    placeholderTextColor={Colors.textMuted}
                    keyboardType="number-pad"
                    value={set.reps}
                    onChangeText={(v) => updateSet(i, "reps", v)}
                  />
                  <TouchableOpacity
                    onPress={() => removeSetRow(i)}
                    className="w-8 items-center"
                    disabled={sets.length <= 1}
                  >
                    <Ionicons
                      name="close-circle"
                      size={20}
                      color={sets.length <= 1 ? Colors.border : Colors.error}
                    />
                  </TouchableOpacity>
                </View>
              ))}
            </ScrollView>

            {/* Add Set */}
            <TouchableOpacity
              className="flex-row items-center justify-center py-3 mt-1 mb-4 rounded-xl border border-dashed border-border"
              onPress={addSetRow}
            >
              <Ionicons name="add" size={18} color={Colors.accent.workout} />
              <Text className="text-accent-workout font-semibold ml-1">
                Add Set
              </Text>
            </TouchableOpacity>

            {/* Save */}
            <TouchableOpacity
              className="bg-accent-workout rounded-2xl py-4 items-center"
              onPress={handleSave}
              disabled={isSaving}
              activeOpacity={0.85}
            >
              {isSaving ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text className="text-white font-bold text-lg">
                  Save {sets.filter((s) => s.weight && s.reps).length} Sets
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}
