import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { Colors } from "@/constants/theme";
import { calculate1RM } from "@/lib/oneRM";
import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Standard plates (each side, in kg)
const PLATES = [25, 20, 15, 10, 5, 2.5, 1.25];
const DEFAULT_BAR = 20;

function calculatePlates(
  target: number,
  barWeight: number,
): { plates: number[]; remainder: number } | null {
  const perSide = (target - barWeight) / 2;
  if (perSide <= 0) return null;
  const plates: number[] = [];
  let remaining = perSide;
  for (const plate of PLATES) {
    while (remaining >= plate - 0.001) {
      plates.push(plate);
      remaining -= plate;
    }
  }
  return { plates, remainder: Math.round(remaining * 100) / 100 };
}

export default function WorkoutTools() {
  // 1RM Calculator state
  const [ormWeight, setOrmWeight] = useState("");
  const [ormReps, setOrmReps] = useState("");
  const [ormFormula, setOrmFormula] = useState<"epley" | "brzycki">("epley");

  // Plate Calculator state
  const [plateTarget, setPlateTarget] = useState("");
  const [barWeight, setBarWeight] = useState(String(DEFAULT_BAR));

  // 1RM result
  const orm =
    ormWeight && ormReps && Number(ormWeight) > 0 && Number(ormReps) > 0
      ? calculate1RM(Number(ormWeight), Number(ormReps), ormFormula)
      : null;

  // Percentage table
  const pctTable = orm
    ? [100, 95, 90, 85, 80, 75, 70, 65, 60, 55, 50].map((pct) => ({
        pct,
        weight: Math.round(orm * (pct / 100)),
      }))
    : null;

  // Plate result
  const plateResult =
    plateTarget && Number(plateTarget) > Number(barWeight || DEFAULT_BAR)
      ? calculatePlates(Number(plateTarget), Number(barWeight || DEFAULT_BAR))
      : null;

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <ScreenHeader title="Tools" subtitle="Calculators and utilities" />

      <ScrollView className="flex-1 px-6">
        {/* 1RM Calculator */}
        <View className="bg-surface rounded-2xl p-5 border border-border mb-4">
          <View className="flex-row items-center mb-4">
            <Ionicons
              name="fitness-outline"
              size={20}
              color={Colors.accent.workout}
            />
            <Text className="text-text font-bold text-base ml-2">
              1RM Calculator
            </Text>
          </View>

          <View className="flex-row gap-3 mb-3">
            <View className="flex-1">
              <Text className="text-text-muted text-xs mb-1">Weight (kg)</Text>
              <TextInput
                placeholder="0"
                placeholderTextColor={Colors.textMuted}
                value={ormWeight}
                onChangeText={setOrmWeight}
                keyboardType="numeric"
                className="bg-background text-text rounded-xl px-4 py-3 border border-border"
              />
            </View>
            <View className="flex-1">
              <Text className="text-text-muted text-xs mb-1">Reps</Text>
              <TextInput
                placeholder="0"
                placeholderTextColor={Colors.textMuted}
                value={ormReps}
                onChangeText={setOrmReps}
                keyboardType="numeric"
                className="bg-background text-text rounded-xl px-4 py-3 border border-border"
              />
            </View>
          </View>

          {/* Formula toggle */}
          <View className="flex-row gap-2 mb-4">
            {(["epley", "brzycki"] as const).map((f) => (
              <TouchableOpacity
                key={f}
                className={`flex-1 py-2.5 rounded-xl border items-center ${
                  ormFormula === f
                    ? "bg-accent-workout/20 border-accent-workout/40"
                    : "bg-background border-border"
                }`}
                onPress={() => setOrmFormula(f)}
              >
                <Text
                  className={`text-sm font-bold capitalize ${
                    ormFormula === f
                      ? "text-accent-workout"
                      : "text-text-secondary"
                  }`}
                >
                  {f}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Result */}
          {orm !== null ? (
            <View className="bg-accent-workout/10 rounded-xl p-4 border border-accent-workout/20 mb-3">
              <Text className="text-text-secondary text-xs mb-1">
                Estimated 1RM ({ormFormula})
              </Text>
              <Text className="text-accent-workout text-3xl font-bold">
                {orm} kg
              </Text>
            </View>
          ) : null}

          {/* Percentage table */}
          {pctTable ? (
            <View>
              <Text className="text-text-secondary text-xs font-bold mb-2 mt-2">
                Training Percentages
              </Text>
              {pctTable.map((row) => (
                <View
                  key={row.pct}
                  className="flex-row justify-between py-1.5 border-b border-border/50"
                >
                  <Text className="text-text-secondary text-sm">
                    {row.pct}%
                  </Text>
                  <Text className="text-text font-bold text-sm">
                    {row.weight} kg
                  </Text>
                </View>
              ))}
            </View>
          ) : null}
        </View>

        {/* Plate Calculator */}
        <View className="bg-surface rounded-2xl p-5 border border-border mb-8">
          <View className="flex-row items-center mb-4">
            <Ionicons
              name="disc-outline"
              size={20}
              color={Colors.accent.workout}
            />
            <Text className="text-text font-bold text-base ml-2">
              Plate Calculator
            </Text>
          </View>

          <View className="flex-row gap-3 mb-3">
            <View className="flex-1">
              <Text className="text-text-muted text-xs mb-1">
                Target Weight (kg)
              </Text>
              <TextInput
                placeholder="0"
                placeholderTextColor={Colors.textMuted}
                value={plateTarget}
                onChangeText={setPlateTarget}
                keyboardType="numeric"
                className="bg-background text-text rounded-xl px-4 py-3 border border-border"
              />
            </View>
            <View className="flex-1">
              <Text className="text-text-muted text-xs mb-1">
                Bar Weight (kg)
              </Text>
              <TextInput
                placeholder="20"
                placeholderTextColor={Colors.textMuted}
                value={barWeight}
                onChangeText={setBarWeight}
                keyboardType="numeric"
                className="bg-background text-text rounded-xl px-4 py-3 border border-border"
              />
            </View>
          </View>

          {/* Quick target buttons */}
          <View className="flex-row flex-wrap gap-2 mb-4">
            {[60, 80, 100, 120, 140, 160, 180, 200].map((w) => (
              <TouchableOpacity
                key={w}
                className={`px-3 py-1.5 rounded-lg border ${
                  Number(plateTarget) === w
                    ? "bg-accent-workout/20 border-accent-workout/40"
                    : "bg-background border-border"
                }`}
                onPress={() => setPlateTarget(String(w))}
              >
                <Text
                  className={`text-xs font-bold ${
                    Number(plateTarget) === w
                      ? "text-accent-workout"
                      : "text-text-secondary"
                  }`}
                >
                  {w}kg
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Result */}
          {plateResult ? (
            <View className="bg-accent-workout/10 rounded-xl p-4 border border-accent-workout/20">
              <Text className="text-text-secondary text-xs mb-2">
                Each side ({Number(barWeight || DEFAULT_BAR)}kg bar)
              </Text>
              {plateResult.plates.length > 0 ? (
                <View className="flex-row flex-wrap gap-2">
                  {/* Group plates by weight */}
                  {Object.entries(
                    plateResult.plates.reduce<Record<number, number>>(
                      (acc, p) => {
                        acc[p] = (acc[p] || 0) + 1;
                        return acc;
                      },
                      {},
                    ),
                  )
                    .sort(([a], [b]) => Number(b) - Number(a))
                    .map(([weight, count]) => (
                      <View
                        key={weight}
                        className="bg-accent-workout/20 rounded-lg px-4 py-2 items-center"
                      >
                        <Text className="text-accent-workout font-bold text-lg">
                          {weight}kg
                        </Text>
                        <Text className="text-text-muted text-xs">
                          ×{count}
                        </Text>
                      </View>
                    ))}
                </View>
              ) : (
                <Text className="text-text-muted text-sm">Just the bar!</Text>
              )}
              {plateResult.remainder > 0 ? (
                <Text className="text-warning text-xs mt-2">
                  Note: {plateResult.remainder}kg can't be loaded with standard
                  plates
                </Text>
              ) : null}
            </View>
          ) : plateTarget &&
            Number(plateTarget) <= Number(barWeight || DEFAULT_BAR) ? (
            <View className="bg-surface rounded-xl p-4 border border-border items-center">
              <Text className="text-text-muted text-sm">
                Target must be greater than bar weight
              </Text>
            </View>
          ) : null}
        </View>

        <View className="h-8" />
      </ScrollView>
    </SafeAreaView>
  );
}
