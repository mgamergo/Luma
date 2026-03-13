import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { Colors } from "@/constants/theme";
import { api } from "@/convex/_generated/api";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { Ionicons } from "@expo/vector-icons";
import { useMutation, useQuery } from "convex/react";
import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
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

const UNIT_OPTIONS = [
  { label: "Metric (kg)", value: "kg" },
  { label: "Imperial (lbs)", value: "lbs" },
];

const FORMULA_OPTIONS = [
  { label: "Epley", value: "epley", desc: "Best for moderate reps (3-10)" },
  { label: "Brzycki", value: "brzycki", desc: "Best for low reps (1-6)" },
];

const DEFAULT_PLATES = [
  { weightKg: 25, count: 2 },
  { weightKg: 20, count: 2 },
  { weightKg: 15, count: 2 },
  { weightKg: 10, count: 2 },
  { weightKg: 5, count: 2 },
  { weightKg: 2.5, count: 2 },
  { weightKg: 1.25, count: 2 },
];

type PlateEntry = { weightKg: string; count: string };

export default function WorkoutSettingsPage() {
  const { user } = useCurrentUser();
  const insets = useSafeAreaInsets();
  const settings = useQuery(
    api.workout.settings.get,
    user?._id ? { userId: user._id } : "skip",
  );
  const setSettings = useMutation(api.workout.settings.set);

  const [unitPreference, setUnitPreference] = useState("kg");
  const [barbellWeight, setBarbellWeight] = useState("20");
  const [defaultRest, setDefaultRest] = useState("90");
  const [oneRmFormula, setOneRmFormula] = useState("epley");
  const [plates, setPlates] = useState<PlateEntry[]>(
    DEFAULT_PLATES.map((p) => ({
      weightKg: String(p.weightKg),
      count: String(p.count),
    })),
  );
  const [isSaving, setIsSaving] = useState(false);
  const [loaded, setLoaded] = useState(false);

  // Load existing settings
  useEffect(() => {
    if (settings && !loaded) {
      setUnitPreference(settings.unitPreference);
      setBarbellWeight(String(settings.barbellWeightKg));
      setDefaultRest(String(settings.defaultRestSeconds));
      setOneRmFormula(settings.oneRmFormula);
      if (settings.availablePlates.length > 0) {
        setPlates(
          settings.availablePlates.map((p) => ({
            weightKg: String(p.weightKg),
            count: String(p.count),
          })),
        );
      }
      setLoaded(true);
    }
  }, [settings, loaded]);

  const updatePlate = (
    index: number,
    field: keyof PlateEntry,
    value: string,
  ) => {
    setPlates((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: value };
      return copy;
    });
  };

  const addPlate = () => {
    setPlates((prev) => [...prev, { weightKg: "", count: "2" }]);
  };

  const removePlate = (index: number) => {
    if (plates.length <= 1) return;
    setPlates((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    if (!user?._id) return;

    const validPlates = plates
      .filter((p) => p.weightKg && p.count)
      .map((p) => ({
        weightKg: parseFloat(p.weightKg),
        count: parseInt(p.count, 10),
      }))
      .filter((p) => p.weightKg > 0 && p.count > 0)
      .sort((a, b) => b.weightKg - a.weightKg);

    if (validPlates.length === 0) {
      Alert.alert("Error", "Add at least one plate size.");
      return;
    }

    setIsSaving(true);
    try {
      await setSettings({
        userId: user._id,
        unitPreference,
        barbellWeightKg: parseFloat(barbellWeight) || 20,
        availablePlates: validPlates,
        defaultRestSeconds: parseInt(defaultRest, 10) || 90,
        oneRmFormula,
      });
      Alert.alert("Saved", "Workout settings updated!");
    } catch {
      Alert.alert("Error", "Failed to save settings.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <ScreenHeader
        title="Workout Settings"
        subtitle="Units, barbell & plates"
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView
          className="flex-1 px-6"
          showsVerticalScrollIndicator={false}
        >
          {/* Unit Preference */}
          <Text className="text-text-secondary text-xs uppercase tracking-wider mb-3 mt-2">
            Weight Unit
          </Text>
          <View className="flex-row gap-3 mb-6">
            {UNIT_OPTIONS.map((opt) => (
              <TouchableOpacity
                key={opt.value}
                className={`flex-1 rounded-xl py-4 items-center border ${
                  unitPreference === opt.value
                    ? "bg-accent-workout/15 border-accent-workout/50"
                    : "bg-surface border-border"
                }`}
                onPress={() => setUnitPreference(opt.value)}
              >
                <Text
                  className={`font-bold ${
                    unitPreference === opt.value
                      ? "text-accent-workout"
                      : "text-text"
                  }`}
                >
                  {opt.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Barbell Weight & Rest Timer */}
          <Text className="text-text-secondary text-xs uppercase tracking-wider mb-3">
            Defaults
          </Text>
          <View className="bg-surface rounded-2xl border border-border p-4 mb-6">
            <View className="flex-row gap-3">
              <View className="flex-1">
                <Text className="text-text-muted text-xs mb-1.5">
                  Barbell Weight (kg)
                </Text>
                <TextInput
                  className="bg-background rounded-xl px-4 py-3 text-text border border-border"
                  placeholder="20"
                  placeholderTextColor={Colors.textMuted}
                  keyboardType="decimal-pad"
                  value={barbellWeight}
                  onChangeText={setBarbellWeight}
                />
              </View>
              <View className="flex-1">
                <Text className="text-text-muted text-xs mb-1.5">
                  Rest Timer (sec)
                </Text>
                <TextInput
                  className="bg-background rounded-xl px-4 py-3 text-text border border-border"
                  placeholder="90"
                  placeholderTextColor={Colors.textMuted}
                  keyboardType="number-pad"
                  value={defaultRest}
                  onChangeText={setDefaultRest}
                />
              </View>
            </View>
          </View>

          {/* 1RM Formula */}
          <Text className="text-text-secondary text-xs uppercase tracking-wider mb-3">
            1RM Formula
          </Text>
          <View className="bg-surface rounded-2xl border border-border overflow-hidden mb-6">
            {FORMULA_OPTIONS.map((formula, index) => (
              <TouchableOpacity
                key={formula.value}
                className={`flex-row items-center px-4 py-3.5 ${
                  index < FORMULA_OPTIONS.length - 1
                    ? "border-b border-border"
                    : ""
                }`}
                onPress={() => setOneRmFormula(formula.value)}
              >
                <View
                  className={`w-5 h-5 rounded-full border-2 items-center justify-center mr-3 ${
                    oneRmFormula === formula.value
                      ? "border-accent-workout"
                      : "border-border"
                  }`}
                >
                  {oneRmFormula === formula.value && (
                    <View className="w-2.5 h-2.5 rounded-full bg-accent-workout" />
                  )}
                </View>
                <View className="flex-1">
                  <Text className="text-text text-[15px]">{formula.label}</Text>
                  <Text className="text-text-muted text-xs">
                    {formula.desc}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>

          {/* Available Plates */}
          <Text className="text-text-secondary text-xs uppercase tracking-wider mb-3">
            Available Plates
          </Text>
          <View className="bg-surface rounded-2xl border border-border p-4 mb-4">
            {/* Headers */}
            <View className="flex-row items-center mb-2 px-1">
              <Text className="text-text-muted text-xs flex-1">
                Weight (kg)
              </Text>
              <Text className="text-text-muted text-xs flex-1 text-center">
                Pairs
              </Text>
              <View className="w-8" />
            </View>

            {plates.map((plate, i) => (
              <View key={i} className="flex-row items-center mb-2">
                <TextInput
                  className="flex-1 bg-background rounded-xl px-4 py-3 text-text border border-border mr-2"
                  placeholder="25"
                  placeholderTextColor={Colors.textMuted}
                  keyboardType="decimal-pad"
                  value={plate.weightKg}
                  onChangeText={(v) => updatePlate(i, "weightKg", v)}
                />
                <TextInput
                  className="flex-1 bg-background rounded-xl px-4 py-3 text-text text-center border border-border mr-2"
                  placeholder="2"
                  placeholderTextColor={Colors.textMuted}
                  keyboardType="number-pad"
                  value={plate.count}
                  onChangeText={(v) => updatePlate(i, "count", v)}
                />
                <TouchableOpacity
                  onPress={() => removePlate(i)}
                  className="w-8 items-center"
                  disabled={plates.length <= 1}
                >
                  <Ionicons
                    name="close-circle"
                    size={20}
                    color={plates.length <= 1 ? Colors.border : Colors.error}
                  />
                </TouchableOpacity>
              </View>
            ))}

            <TouchableOpacity
              className="flex-row items-center justify-center py-3 mt-1 rounded-xl border border-dashed border-border"
              onPress={addPlate}
            >
              <Ionicons name="add" size={18} color={Colors.accent.workout} />
              <Text className="text-accent-workout font-semibold ml-1">
                Add Plate
              </Text>
            </TouchableOpacity>
          </View>

          <View className="h-24" />
        </ScrollView>

        {/* Sticky Save Button */}
        <View
          className="px-6 pt-3 border-t border-border bg-background"
          style={{ paddingBottom: Math.max(insets.bottom, 16) + 8 }}
        >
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
                Save Settings
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
