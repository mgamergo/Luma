import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { MUSCLE_GROUPS, SEED_EXERCISES } from "@/constants/exercises";
import { Colors } from "@/constants/theme";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { Ionicons } from "@expo/vector-icons";
import { useMutation, useQuery } from "convex/react";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
    ActivityIndicator,
    Alert,
    FlatList,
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

const EQUIPMENT_OPTIONS = [
  "Barbell",
  "Dumbbell",
  "Cable",
  "Machine",
  "Bodyweight",
  "Kettlebell",
  "Band",
  "Smith Machine",
  "Other",
];

export default function ExerciseLibrary() {
  const router = useRouter();
  const { user } = useCurrentUser();
  const allExercises = useQuery(api.workout.exercises.getAll);
  const createExercise = useMutation(api.workout.exercises.create);
  const seedExercises = useMutation(api.workout.exercises.seed);
  const softDelete = useMutation(api.workout.exercises.softDelete);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState("");
  const [newMuscle, setNewMuscle] = useState("Chest");
  const [newEquipment, setNewEquipment] = useState("Barbell");

  const isLoading = allExercises === undefined;
  const exercises = allExercises ?? [];
  const isEmpty = !isLoading && exercises.length === 0;

  const filtered = exercises.filter((ex) => {
    const matchesSearch =
      !searchQuery ||
      ex.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ex.muscleGroup.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ex.equipment.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesGroup = !selectedGroup || ex.muscleGroup === selectedGroup;
    return matchesSearch && matchesGroup;
  });

  // Group by muscle group for display
  const grouped = filtered.reduce<Record<string, typeof filtered>>(
    (acc, ex) => {
      if (!acc[ex.muscleGroup]) acc[ex.muscleGroup] = [];
      acc[ex.muscleGroup].push(ex);
      return acc;
    },
    {},
  );

  const handleSeed = async () => {
    const result = await seedExercises({ exercises: SEED_EXERCISES });
    if (result.seeded) {
      Alert.alert("Done", `Seeded ${result.count} exercises!`);
    } else {
      Alert.alert("Already seeded", "Exercise library already has data.");
    }
  };

  const handleCreate = async () => {
    if (!user?._id || !newName.trim()) return;
    await createExercise({
      userId: user._id,
      name: newName.trim(),
      muscleGroup: newMuscle,
      equipment: newEquipment,
    });
    setNewName("");
    setShowCreate(false);
  };

  const handleDelete = (exerciseId: Id<"exercises">, name: string) => {
    Alert.alert("Delete Exercise", `Remove "${name}" from library?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => softDelete({ exerciseId }),
      },
    ]);
  };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <ScreenHeader
        title="Exercise Library"
        subtitle={`${exercises.length} exercises`}
        rightAction={
          <TouchableOpacity
            className="bg-accent-workout/20 border border-accent-workout/30 px-4 py-2 rounded-xl"
            onPress={() => setShowCreate(true)}
          >
            <Text className="text-accent-workout font-bold text-sm">+ Add</Text>
          </TouchableOpacity>
        }
      />

      {/* Search */}
      <View className="px-6 mb-3">
        <View className="flex-row items-center bg-surface rounded-xl border border-border px-4">
          <Ionicons name="search" size={18} color={Colors.textMuted} />
          <TextInput
            placeholder="Search exercises..."
            placeholderTextColor={Colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
            className="flex-1 text-text py-3 ml-2"
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => setSearchQuery("")}>
              <Ionicons
                name="close-circle"
                size={18}
                color={Colors.textMuted}
              />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      {/* Muscle Group Filter */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ flexGrow: 0, flexShrink: 0 }}
        contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 12 }}
      >
        <TouchableOpacity
          className={`px-3.5 py-1.5 rounded-lg mr-2 border ${
            !selectedGroup
              ? "bg-accent-workout/20 border-accent-workout/40"
              : "bg-surface border-border"
          }`}
          onPress={() => setSelectedGroup(null)}
        >
          <Text
            className={`text-xs font-bold ${
              !selectedGroup ? "text-accent-workout" : "text-text-secondary"
            }`}
          >
            All
          </Text>
        </TouchableOpacity>
        {MUSCLE_GROUPS.map((group) => (
          <TouchableOpacity
            key={group}
            className={`px-3.5 py-1.5 rounded-lg mr-2 border ${
              selectedGroup === group
                ? "bg-accent-workout/20 border-accent-workout/40"
                : "bg-surface border-border"
            }`}
            onPress={() =>
              setSelectedGroup(selectedGroup === group ? null : group)
            }
          >
            <Text
              className={`text-xs font-bold ${
                selectedGroup === group
                  ? "text-accent-workout"
                  : "text-text-secondary"
              }`}
            >
              {group}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Loading state */}
      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={Colors.accent.workout} />
          <Text className="text-text-muted text-sm mt-3">
            Loading exercises...
          </Text>
        </View>
      ) : isEmpty ? (
        <View className="flex-1 px-6 items-center justify-center">
          <Ionicons name="barbell-outline" size={48} color={Colors.textMuted} />
          <Text className="text-text-secondary mt-3 text-center mb-5">
            No exercises in library.{"\n"}Seed from built-in list?
          </Text>
          <TouchableOpacity
            className="bg-accent-workout rounded-xl px-8 py-4"
            onPress={handleSeed}
            activeOpacity={0.8}
          >
            <Text className="text-white font-bold text-base">
              Seed {SEED_EXERCISES.length} Exercises
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={Object.entries(grouped).sort(([a], [b]) => a.localeCompare(b))}
          keyExtractor={([group]) => group}
          contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 32 }}
          renderItem={({ item: [group, exs] }) => (
            <View className="mb-5">
              <Text className="text-text-secondary text-xs font-bold uppercase tracking-wider mb-2">
                {group} ({exs.length})
              </Text>
              {exs
                .sort((a, b) => a.name.localeCompare(b.name))
                .map((ex) => (
                  <TouchableOpacity
                    key={ex._id}
                    className="flex-row items-center bg-surface rounded-xl py-3 px-4 mb-1.5 border border-border"
                    onPress={() =>
                      router.push(`/workout/exercise/${ex._id}` as any)
                    }
                    onLongPress={() =>
                      ex.isCustom ? handleDelete(ex._id, ex.name) : undefined
                    }
                  >
                    <View className="flex-1">
                      <Text className="text-text text-sm font-medium">
                        {ex.name}
                      </Text>
                      <Text className="text-text-muted text-xs">
                        {ex.equipment}
                      </Text>
                    </View>
                    {ex.isCustom ? (
                      <View className="bg-primary/10 px-2 py-0.5 rounded mr-2">
                        <Text className="text-primary text-[10px] font-bold">
                          CUSTOM
                        </Text>
                      </View>
                    ) : null}
                    <Ionicons
                      name="chevron-forward"
                      size={16}
                      color={Colors.textMuted}
                    />
                  </TouchableOpacity>
                ))}
            </View>
          )}
        />
      )}

      {/* Create Exercise Modal */}
      <Modal
        visible={showCreate}
        animationType="slide"
        transparent
        onRequestClose={() => setShowCreate(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          className="flex-1 justify-end"
        >
          <TouchableOpacity
            className="flex-1"
            activeOpacity={1}
            onPress={() => setShowCreate(false)}
          />
          <View className="bg-surface rounded-t-3xl border-t border-border px-6 pt-6 pb-10">
            <View className="flex-row justify-between items-center mb-5">
              <Text className="text-text text-lg font-bold">
                Add Custom Exercise
              </Text>
              <TouchableOpacity onPress={() => setShowCreate(false)}>
                <Ionicons name="close" size={24} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <TextInput
              placeholder="Exercise name"
              placeholderTextColor={Colors.textMuted}
              value={newName}
              onChangeText={setNewName}
              className="bg-background text-text rounded-xl px-4 py-3 mb-4 border border-border"
              autoFocus
            />

            <Text className="text-text-secondary text-sm mb-2">
              Muscle Group
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              className="mb-4"
            >
              {MUSCLE_GROUPS.map((g) => (
                <TouchableOpacity
                  key={g}
                  className={`px-3 py-2 rounded-lg mr-2 border ${
                    newMuscle === g
                      ? "bg-accent-workout/20 border-accent-workout/40"
                      : "bg-background border-border"
                  }`}
                  onPress={() => setNewMuscle(g)}
                >
                  <Text
                    className={`text-xs ${newMuscle === g ? "text-accent-workout font-bold" : "text-text-secondary"}`}
                  >
                    {g}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text className="text-text-secondary text-sm mb-2">Equipment</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              className="mb-5"
            >
              {EQUIPMENT_OPTIONS.map((e) => (
                <TouchableOpacity
                  key={e}
                  className={`px-3 py-2 rounded-lg mr-2 border ${
                    newEquipment === e
                      ? "bg-accent-workout/20 border-accent-workout/40"
                      : "bg-background border-border"
                  }`}
                  onPress={() => setNewEquipment(e)}
                >
                  <Text
                    className={`text-xs ${newEquipment === e ? "text-accent-workout font-bold" : "text-text-secondary"}`}
                  >
                    {e}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <TouchableOpacity
              onPress={handleCreate}
              className={`rounded-xl py-4 items-center ${newName.trim() ? "bg-accent-workout" : "bg-accent-workout/30"}`}
              disabled={!newName.trim()}
              activeOpacity={0.8}
            >
              <Text className="text-white font-bold text-base">
                Add Exercise
              </Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}
