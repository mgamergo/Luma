import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { Colors } from "@/constants/theme";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { Ionicons } from "@expo/vector-icons";
import { useMutation, useQuery } from "convex/react";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function WorkoutTemplates() {
  const router = useRouter();
  const { user } = useCurrentUser();
  const templates = useQuery(
    api.workout.templates.getAll,
    user?._id ? { userId: user._id } : "skip",
  );
  const allExercises = useQuery(api.workout.exercises.getAll);
  const createTemplate = useMutation(api.workout.templates.create);
  const deleteTemplate = useMutation(api.workout.templates.deleteTemplate);

  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState("");
  const [notes, setNotes] = useState("");
  const [selectedExercises, setSelectedExercises] = useState<
    { exerciseId: Id<"exercises">; name: string }[]
  >([]);
  const [showExercisePicker, setShowExercisePicker] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const resetForm = () => {
    setName("");
    setNotes("");
    setSelectedExercises([]);
    setShowCreate(false);
  };

  const handleCreate = async () => {
    if (!user?._id || !name.trim() || selectedExercises.length === 0) return;
    await createTemplate({
      userId: user._id,
      name: name.trim(),
      exercises: selectedExercises.map((ex, i) => ({
        exerciseId: ex.exerciseId,
        order: i + 1,
      })),
      notes: notes.trim() || undefined,
    });
    resetForm();
  };

  const handleDelete = (
    templateId: Id<"workoutTemplates">,
    templateName: string,
  ) => {
    Alert.alert("Delete Template", `Delete "${templateName}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => deleteTemplate({ templateId }),
      },
    ]);
  };

  const filteredExercises = (allExercises ?? []).filter(
    (ex) =>
      ex.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ex.muscleGroup.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const toggleExercise = (ex: { _id: Id<"exercises">; name: string }) => {
    setSelectedExercises((prev) => {
      const exists = prev.find((e) => e.exerciseId === ex._id);
      if (exists) return prev.filter((e) => e.exerciseId !== ex._id);
      return [...prev, { exerciseId: ex._id, name: ex.name }];
    });
  };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <ScreenHeader
        title="Templates"
        subtitle="Create and manage workout templates"
        rightAction={
          <TouchableOpacity
            className="bg-accent-workout/20 border border-accent-workout/30 px-4 py-2 rounded-xl"
            onPress={() => setShowCreate(true)}
          >
            <Text className="text-accent-workout font-bold text-sm">+ New</Text>
          </TouchableOpacity>
        }
      />

      <FlatList
        data={templates ?? []}
        keyExtractor={(item) => item._id}
        contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 32 }}
        ListEmptyComponent={
          <View className="bg-surface rounded-2xl p-8 border border-border items-center mt-4">
            <Ionicons
              name="clipboard-outline"
              size={40}
              color={Colors.textMuted}
            />
            <Text className="text-text-secondary mt-3 text-center">
              No templates yet.{"\n"}Create one to speed up your workouts!
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            className="bg-surface rounded-xl p-4 mb-3 border border-border"
            activeOpacity={0.7}
            onLongPress={() => handleDelete(item._id, item.name)}
          >
            <View className="flex-row justify-between items-center mb-2">
              <Text className="text-text font-bold text-base flex-1">
                {item.name}
              </Text>
              <View className="bg-accent-workout/10 px-2.5 py-1 rounded-lg">
                <Text className="text-accent-workout text-xs font-bold">
                  {item.exercises.length} exercises
                </Text>
              </View>
            </View>
            {item.notes ? (
              <Text className="text-text-muted text-xs mb-2">{item.notes}</Text>
            ) : null}
            <View className="flex-row flex-wrap gap-1.5 mt-1">
              {item.exercises.map((ex, i) => {
                const exercise = (allExercises ?? []).find(
                  (e) => e._id === ex.exerciseId,
                );
                return (
                  <View
                    key={i}
                    className="bg-background px-2.5 py-1 rounded-lg"
                  >
                    <Text className="text-text-secondary text-xs">
                      {exercise?.name ?? "Unknown"}
                    </Text>
                  </View>
                );
              })}
            </View>
          </TouchableOpacity>
        )}
      />

      {/* Create Template Modal */}
      <Modal
        visible={showCreate}
        animationType="slide"
        transparent
        onRequestClose={resetForm}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          className="flex-1 justify-end"
        >
          <TouchableOpacity
            className="flex-1"
            activeOpacity={1}
            onPress={resetForm}
          />
          <View className="bg-surface rounded-t-3xl border-t border-border px-6 pt-6 pb-10 max-h-[80%]">
            <View className="flex-row justify-between items-center mb-5">
              <Text className="text-text text-lg font-bold">New Template</Text>
              <TouchableOpacity onPress={resetForm}>
                <Ionicons name="close" size={24} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <TextInput
              placeholder="Template name (e.g. Push Day)"
              placeholderTextColor={Colors.textMuted}
              value={name}
              onChangeText={setName}
              className="bg-background text-text rounded-xl px-4 py-3 mb-3 border border-border"
              autoFocus
            />

            <TextInput
              placeholder="Notes (optional)"
              placeholderTextColor={Colors.textMuted}
              value={notes}
              onChangeText={setNotes}
              className="bg-background text-text rounded-xl px-4 py-3 mb-4 border border-border"
            />

            {/* Selected exercises */}
            <Text className="text-text-secondary text-sm mb-2 font-bold">
              Exercises ({selectedExercises.length})
            </Text>
            {selectedExercises.map((ex, i) => (
              <View
                key={ex.exerciseId}
                className="flex-row items-center bg-background rounded-lg px-3 py-2 mb-1.5 border border-border"
              >
                <Text className="text-text-muted text-xs w-6">{i + 1}.</Text>
                <Text className="text-text text-sm flex-1">{ex.name}</Text>
                <TouchableOpacity
                  onPress={() =>
                    setSelectedExercises((p) =>
                      p.filter((e) => e.exerciseId !== ex.exerciseId),
                    )
                  }
                >
                  <Ionicons
                    name="close-circle"
                    size={18}
                    color={Colors.error}
                  />
                </TouchableOpacity>
              </View>
            ))}

            <TouchableOpacity
              className="bg-accent-workout/10 border border-accent-workout/30 rounded-xl py-3 items-center mt-2 mb-5"
              onPress={() => setShowExercisePicker(true)}
            >
              <Text className="text-accent-workout font-bold text-sm">
                + Add Exercises
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleCreate}
              className={`rounded-xl py-4 items-center ${
                name.trim() && selectedExercises.length > 0
                  ? "bg-accent-workout"
                  : "bg-accent-workout/30"
              }`}
              disabled={!name.trim() || selectedExercises.length === 0}
              activeOpacity={0.8}
            >
              <Text className="text-white font-bold text-base">
                Create Template
              </Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Exercise Picker Modal */}
      <Modal
        visible={showExercisePicker}
        animationType="slide"
        transparent
        onRequestClose={() => setShowExercisePicker(false)}
      >
        <View className="flex-1 bg-background/95 pt-16">
          <View className="flex-row items-center px-6 mb-4">
            <TouchableOpacity
              onPress={() => {
                setShowExercisePicker(false);
                setSearchQuery("");
              }}
              className="mr-3"
            >
              <Ionicons name="arrow-back" size={24} color={Colors.text} />
            </TouchableOpacity>
            <Text className="text-text text-lg font-bold flex-1">
              Select Exercises
            </Text>
            <TouchableOpacity
              onPress={() => {
                setShowExercisePicker(false);
                setSearchQuery("");
              }}
              className="bg-accent-workout px-4 py-2 rounded-xl"
            >
              <Text className="text-white font-bold text-sm">
                Done ({selectedExercises.length})
              </Text>
            </TouchableOpacity>
          </View>

          <View className="px-6 mb-3">
            <TextInput
              placeholder="Search exercises..."
              placeholderTextColor={Colors.textMuted}
              value={searchQuery}
              onChangeText={setSearchQuery}
              className="bg-surface text-text rounded-xl px-4 py-3 border border-border"
            />
          </View>

          <FlatList
            data={filteredExercises}
            keyExtractor={(item) => item._id}
            contentContainerStyle={{ paddingHorizontal: 24 }}
            renderItem={({ item }) => {
              const isSelected = selectedExercises.some(
                (e) => e.exerciseId === item._id,
              );
              return (
                <TouchableOpacity
                  className={`flex-row items-center py-3 px-4 mb-1.5 rounded-xl border ${
                    isSelected
                      ? "bg-accent-workout/15 border-accent-workout/40"
                      : "bg-surface border-border"
                  }`}
                  onPress={() => toggleExercise(item)}
                >
                  <View className="flex-1">
                    <Text
                      className={`text-sm font-medium ${
                        isSelected ? "text-accent-workout" : "text-text"
                      }`}
                    >
                      {item.name}
                    </Text>
                    <Text className="text-text-muted text-xs">
                      {item.muscleGroup} · {item.equipment}
                    </Text>
                  </View>
                  <Ionicons
                    name={
                      isSelected ? "checkmark-circle" : "add-circle-outline"
                    }
                    size={22}
                    color={
                      isSelected ? Colors.accent.workout : Colors.textMuted
                    }
                  />
                </TouchableOpacity>
              );
            }}
          />
        </View>
      </Modal>
    </SafeAreaView>
  );
}
