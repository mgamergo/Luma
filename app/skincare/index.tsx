import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { api } from "@/convex/_generated/api";
import { Colors } from "@/constants/theme";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { Ionicons } from "@expo/vector-icons";
import { useMutation, useQuery } from "convex/react";
import React, { useState } from "react";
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

const TIME_OPTIONS = ["Morning", "Evening", "Anytime"];
const CATEGORIES = ["Cleanser", "Toner", "Serum", "Moisturizer", "Sunscreen", "Mask", "Exfoliant", "Eye Cream", "Other"];

export default function SkincareDashboard() {
  const { user } = useCurrentUser();
  const [showCreateForm, setShowCreateForm] = useState(false);

  // Create routine form
  const [routineName, setRoutineName] = useState("");
  const [timeOfDay, setTimeOfDay] = useState("Morning");
  const [steps, setSteps] = useState<{ productName: string; category: string }[]>([]);
  const [newProduct, setNewProduct] = useState("");
  const [newCategory, setNewCategory] = useState("Cleanser");

  const routines = useQuery(
    api.skincare.skincare.getRoutines,
    user?._id ? { userId: user._id } : "skip",
  );
  const todaysLogs = useQuery(
    api.skincare.skincare.getTodaysLogs,
    user?._id ? { userId: user._id } : "skip",
  );

  const createRoutine = useMutation(api.skincare.skincare.createRoutine);
  const logCompletion = useMutation(api.skincare.skincare.logRoutineCompletion);
  const deleteRoutine = useMutation(api.skincare.skincare.deleteRoutine);

  const completedRoutineIds = new Set((todaysLogs ?? []).map((log) => log.routineId));

  const resetForm = () => {
    setRoutineName("");
    setTimeOfDay("Morning");
    setSteps([]);
    setNewProduct("");
    setNewCategory("Cleanser");
  };

  const handleAddStep = () => {
    if (!newProduct.trim()) return;
    setSteps([...steps, { productName: newProduct.trim(), category: newCategory }]);
    setNewProduct("");
  };

  const handleRemoveStep = (index: number) => {
    setSteps(steps.filter((_, i) => i !== index));
  };

  const handleCreateRoutine = async () => {
    if (!user?._id || !routineName.trim()) {
      Alert.alert("Error", "Please enter a routine name");
      return;
    }
    if (steps.length === 0) {
      Alert.alert("Error", "Add at least one step to your routine");
      return;
    }
    try {
      await createRoutine({
        userId: user._id,
        name: routineName.trim(),
        timeOfDay: timeOfDay.toLowerCase(),
        steps: steps.map((s, i) => ({ order: i + 1, productName: s.productName, category: s.category })),
      });
      setShowCreateForm(false);
      resetForm();
    } catch {
      Alert.alert("Error", "Failed to create routine");
    }
  };

  const handleLogRoutine = async (routineId: any, stepCount: number) => {
    if (!user?._id) return;
    try {
      const allSteps = Array.from({ length: stepCount }, (_, i) => i + 1);
      await logCompletion({
        userId: user._id,
        routineId,
        completedSteps: allSteps,
      });
    } catch {
      Alert.alert("Error", "Failed to log routine");
    }
  };

  const handleDeleteRoutine = (routineId: any) => {
    Alert.alert("Delete Routine", "Remove this routine?", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => deleteRoutine({ routineId }) },
    ]);
  };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <ScreenHeader title="Skincare" subtitle="Daily routines & skin log" />

      <ScrollView className="flex-1 px-6">
        {(routines ?? []).length === 0 ? (
          <View className="bg-surface rounded-2xl p-6 border border-border items-center mb-4">
            <Ionicons name="sparkles" size={32} color={Colors.accent.skincare} />
            <Text className="text-text font-bold mb-2 mt-3">No Routines Yet</Text>
            <Text className="text-text-secondary text-sm text-center">
              Create your morning or evening skincare routine to get started.
            </Text>
          </View>
        ) : (
          (routines ?? []).map((routine) => {
            const isCompleted = completedRoutineIds.has(routine._id);
            return (
              <TouchableOpacity
                key={routine._id}
                className={`bg-surface rounded-2xl p-5 mb-3 border ${isCompleted ? "border-green-500/30" : "border-border"}`}
                onLongPress={() => handleDeleteRoutine(routine._id)}
                activeOpacity={0.8}
              >
                <View className="flex-row justify-between items-center">
                  <View className="flex-1">
                    <Text className="text-text font-bold text-base">{routine.name}</Text>
                    <Text className="text-text-secondary text-xs mt-1">
                      {routine.timeOfDay} · {routine.steps.length} steps
                    </Text>
                    <View className="flex-row flex-wrap mt-2 gap-1">
                      {routine.steps.map((step, i) => (
                        <View key={i} className="bg-background px-2 py-1 rounded-md">
                          <Text className="text-text-muted text-[10px]">{step.productName}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                  {isCompleted ? (
                    <View className="bg-green-500/10 px-3 py-2 rounded-lg ml-3">
                      <Text className="text-green-400 text-xs font-bold">✓ Done</Text>
                    </View>
                  ) : (
                    <TouchableOpacity
                      className="bg-accent-skincare/20 px-4 py-2 rounded-lg ml-3"
                      onPress={() => handleLogRoutine(routine._id, routine.steps.length)}
                    >
                      <Text className="text-accent-skincare font-bold text-xs">Log</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </TouchableOpacity>
            );
          })
        )}

        <TouchableOpacity
          className="bg-accent-skincare/10 border border-accent-skincare/30 rounded-2xl py-4 items-center mt-2 mb-8"
          activeOpacity={0.7}
          onPress={() => setShowCreateForm(true)}
        >
          <Text className="text-accent-skincare font-bold text-base">+ Create Routine</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Create Routine Modal */}
      <Modal visible={showCreateForm} animationType="slide" transparent onRequestClose={() => setShowCreateForm(false)}>
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} className="flex-1 justify-end">
          <TouchableOpacity className="flex-1" activeOpacity={1} onPress={() => setShowCreateForm(false)} />
          <View className="bg-surface rounded-t-3xl border-t border-border px-6 pt-6 pb-10 max-h-[85%]">
            <View className="flex-row justify-between items-center mb-5">
              <Text className="text-text text-lg font-bold">Create Routine</Text>
              <TouchableOpacity onPress={() => setShowCreateForm(false)}>
                <Ionicons name="close" size={24} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <TextInput
              placeholder="Routine name (e.g. Morning glow)"
              placeholderTextColor={Colors.textMuted}
              value={routineName}
              onChangeText={setRoutineName}
              className="bg-background text-text rounded-xl px-4 py-3 mb-3 border border-border"
            />

            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
              {TIME_OPTIONS.map((t) => (
                <TouchableOpacity
                  key={t}
                  onPress={() => setTimeOfDay(t)}
                  className={`px-4 py-2 rounded-lg mr-2 border ${timeOfDay === t ? "bg-accent-skincare/20 border-accent-skincare/50" : "bg-background border-border"}`}
                >
                  <Text className={`text-sm font-medium ${timeOfDay === t ? "text-accent-skincare" : "text-text-secondary"}`}>{t}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Steps list */}
            <Text className="text-text font-bold text-sm mb-2">Steps ({steps.length})</Text>
            <ScrollView className="max-h-32 mb-3">
              {steps.map((step, i) => (
                <View key={i} className="flex-row items-center bg-background rounded-lg px-3 py-2 mb-1 border border-border">
                  <Text className="text-text-muted text-xs w-5">{i + 1}.</Text>
                  <Text className="text-text text-sm flex-1">{step.productName}</Text>
                  <Text className="text-text-muted text-xs mr-2">{step.category}</Text>
                  <TouchableOpacity onPress={() => handleRemoveStep(i)}>
                    <Ionicons name="close-circle" size={18} color={Colors.error} />
                  </TouchableOpacity>
                </View>
              ))}
            </ScrollView>

            {/* Add step */}
            <View className="flex-row gap-2 mb-2">
              <TextInput
                placeholder="Product name"
                placeholderTextColor={Colors.textMuted}
                value={newProduct}
                onChangeText={setNewProduct}
                className="flex-1 bg-background text-text rounded-xl px-4 py-3 border border-border"
              />
              <TouchableOpacity onPress={handleAddStep} className="bg-accent-skincare/20 px-4 rounded-xl items-center justify-center border border-accent-skincare/30">
                <Ionicons name="add" size={20} color={Colors.accent.skincare} />
              </TouchableOpacity>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-5">
              {CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  onPress={() => setNewCategory(cat)}
                  className={`px-3 py-1.5 rounded-md mr-1.5 border ${newCategory === cat ? "bg-accent-skincare/15 border-accent-skincare/40" : "bg-background border-border"}`}
                >
                  <Text className={`text-xs ${newCategory === cat ? "text-accent-skincare" : "text-text-muted"}`}>{cat}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <TouchableOpacity onPress={handleCreateRoutine} className="bg-accent-skincare rounded-xl py-4 items-center" activeOpacity={0.8}>
              <Text className="text-background font-bold text-base">Create Routine</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}
