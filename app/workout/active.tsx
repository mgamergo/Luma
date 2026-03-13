import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { Colors } from "@/constants/theme";
import { useActiveWorkout } from "@/hooks/useActiveWorkout";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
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

export default function ActiveWorkout() {
  const router = useRouter();
  const { session, isActive, endWorkout, addExercise, addSet } = useActiveWorkout();
  const [elapsed, setElapsed] = useState(0);
  const [showAddExercise, setShowAddExercise] = useState(false);
  const [exerciseName, setExerciseName] = useState("");

  // Set logging
  const [showAddSet, setShowAddSet] = useState(false);
  const [activeExerciseIndex, setActiveExerciseIndex] = useState(0);
  const [reps, setReps] = useState("");
  const [weight, setWeight] = useState("");

  useEffect(() => {
    if (!session) return;
    const interval = setInterval(() => {
      setElapsed(Math.round((Date.now() - session.startedAt) / 60000));
    }, 10000);
    setElapsed(Math.round((Date.now() - session.startedAt) / 60000));
    return () => clearInterval(interval);
  }, [session?.startedAt]);

  if (!session || !isActive) {
    return (
      <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
        <ScreenHeader title="Workout" />
        <View className="flex-1 items-center justify-center px-6">
          <Text className="text-text-secondary mb-4">No active workout</Text>
          <TouchableOpacity
            onPress={() => router.back()}
            className="bg-surface px-6 py-3 rounded-xl border border-border"
          >
            <Text className="text-primary font-bold">Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const handleAddExercise = () => {
    if (!exerciseName.trim()) return;
    addExercise("custom-" + Date.now(), exerciseName.trim());
    setExerciseName("");
    setShowAddExercise(false);
  };

  const handleAddSet = () => {
    if (!reps) return;
    addSet(activeExerciseIndex, {
      exerciseId: session.exercises[activeExerciseIndex].exerciseId,
      reps: Number(reps),
      weight: Number(weight) || 0,
      unit: "kg",
    });
    setReps("");
    setWeight("");
    setShowAddSet(false);
  };

  const handleEndWorkout = () => {
    Alert.alert("End Workout", "Finish this workout session?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Finish",
        onPress: () => {
          endWorkout();
          router.back();
        },
      },
    ]);
  };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <ScreenHeader
        title="Active Workout"
        subtitle={`${elapsed} min elapsed`}
        rightAction={
          <TouchableOpacity
            className="bg-red-500/20 border border-red-500/30 px-4 py-2 rounded-xl"
            onPress={handleEndWorkout}
          >
            <Text className="text-red-400 font-bold text-sm">Finish</Text>
          </TouchableOpacity>
        }
      />

      <ScrollView className="flex-1 px-6">
        {session.exercises.length === 0 ? (
          <View className="bg-surface rounded-2xl p-6 border border-border items-center">
            <Text className="text-text-secondary mb-4">No exercises added yet</Text>
            <TouchableOpacity
              className="bg-accent-workout/20 border border-accent-workout/30 px-6 py-3 rounded-xl"
              onPress={() => setShowAddExercise(true)}
            >
              <Text className="text-accent-workout font-bold">+ Add Exercise</Text>
            </TouchableOpacity>
          </View>
        ) : (
          session.exercises.map((exercise, i) => (
            <View key={i} className="bg-surface rounded-xl p-4 mb-3 border border-border">
              <View className="flex-row justify-between items-center mb-2">
                <Text className="text-text font-bold text-base">{exercise.exerciseName}</Text>
                <TouchableOpacity
                  onPress={() => { setActiveExerciseIndex(i); setShowAddSet(true); }}
                  className="bg-accent-workout/20 px-3 py-1.5 rounded-lg"
                >
                  <Text className="text-accent-workout text-xs font-bold">+ Set</Text>
                </TouchableOpacity>
              </View>
              {exercise.sets.length === 0 ? (
                <Text className="text-text-muted text-xs">No sets logged</Text>
              ) : (
                exercise.sets.map((set, j) => (
                  <View key={j} className="flex-row items-center py-1.5 border-t border-border/50">
                    <Text className="text-text-muted text-xs w-8">{j + 1}.</Text>
                    <Text className="text-text text-sm">{set.weight}kg × {set.reps}</Text>
                  </View>
                ))
              )}
            </View>
          ))
        )}

        {session.exercises.length > 0 ? (
          <TouchableOpacity
            className="bg-accent-workout/10 border border-accent-workout/30 rounded-2xl py-4 items-center mt-2 mb-8"
            activeOpacity={0.7}
            onPress={() => setShowAddExercise(true)}
          >
            <Text className="text-accent-workout font-bold text-base">+ Add Exercise</Text>
          </TouchableOpacity>
        ) : null}

        <View className="h-8" />
      </ScrollView>

      {/* Add Exercise Modal */}
      <Modal visible={showAddExercise} animationType="slide" transparent onRequestClose={() => setShowAddExercise(false)}>
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} className="flex-1 justify-end">
          <TouchableOpacity className="flex-1" activeOpacity={1} onPress={() => setShowAddExercise(false)} />
          <View className="bg-surface rounded-t-3xl border-t border-border px-6 pt-6 pb-10">
            <View className="flex-row justify-between items-center mb-5">
              <Text className="text-text text-lg font-bold">Add Exercise</Text>
              <TouchableOpacity onPress={() => setShowAddExercise(false)}>
                <Ionicons name="close" size={24} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>
            <TextInput
              placeholder="Exercise name (e.g. Bench Press)"
              placeholderTextColor={Colors.textMuted}
              value={exerciseName}
              onChangeText={setExerciseName}
              className="bg-background text-text rounded-xl px-4 py-3 mb-5 border border-border"
              autoFocus
            />
            <TouchableOpacity onPress={handleAddExercise} className="bg-accent-workout rounded-xl py-4 items-center" activeOpacity={0.8}>
              <Text className="text-white font-bold text-base">Add</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Add Set Modal */}
      <Modal visible={showAddSet} animationType="slide" transparent onRequestClose={() => setShowAddSet(false)}>
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} className="flex-1 justify-end">
          <TouchableOpacity className="flex-1" activeOpacity={1} onPress={() => setShowAddSet(false)} />
          <View className="bg-surface rounded-t-3xl border-t border-border px-6 pt-6 pb-10">
            <View className="flex-row justify-between items-center mb-5">
              <Text className="text-text text-lg font-bold">
                Log Set — {session.exercises[activeExerciseIndex]?.exerciseName}
              </Text>
              <TouchableOpacity onPress={() => setShowAddSet(false)}>
                <Ionicons name="close" size={24} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>
            <View className="flex-row gap-3 mb-5">
              <TextInput
                placeholder="Weight (kg)"
                placeholderTextColor={Colors.textMuted}
                value={weight}
                onChangeText={setWeight}
                keyboardType="numeric"
                className="flex-1 bg-background text-text rounded-xl px-4 py-3 border border-border"
                autoFocus
              />
              <TextInput
                placeholder="Reps"
                placeholderTextColor={Colors.textMuted}
                value={reps}
                onChangeText={setReps}
                keyboardType="numeric"
                className="flex-1 bg-background text-text rounded-xl px-4 py-3 border border-border"
              />
            </View>
            <TouchableOpacity onPress={handleAddSet} className="bg-accent-workout rounded-xl py-4 items-center" activeOpacity={0.8}>
              <Text className="text-white font-bold text-base">Log Set</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}
