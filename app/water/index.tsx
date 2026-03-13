import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { api } from "@/convex/_generated/api";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useMutation, useQuery } from "convex/react";
import React from "react";
import { Alert, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const QUICK_ADD = [200, 350, 500];

export default function WaterDashboard() {
  const { user } = useCurrentUser();

  const logs = useQuery(
    api.water.water.getTodaysWater,
    user?._id ? { userId: user._id } : "skip",
  );
  const target = useQuery(
    api.water.water.getTarget,
    user?._id ? { userId: user._id } : "skip",
  );

  const logWater = useMutation(api.water.water.logWater);
  const deleteLog = useMutation(api.water.water.deleteWaterLog);

  const totalMl = (logs ?? []).reduce((sum, log) => sum + log.amountMl, 0);
  const goalMl = target?.dailyGoalMl ?? 2500;
  const progress = Math.min((totalMl / goalMl) * 100, 100);

  const handleQuickAdd = async (amount: number) => {
    if (!user?._id) return;
    await logWater({ userId: user._id, amountMl: amount });
  };

  const handleDeleteLog = (logId: any) => {
    Alert.alert("Delete Entry", "Remove this water entry?", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => deleteLog({ logId }) },
    ]);
  };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <ScreenHeader title="Water" subtitle="Stay hydrated" />

      <ScrollView className="flex-1 px-6">
        {/* Progress */}
        <View className="bg-surface rounded-2xl p-6 border border-border items-center mb-6">
          <Text className="text-accent-water text-3xl font-bold">{totalMl} ml</Text>
          <Text className="text-text-secondary mt-1">/ {goalMl} ml</Text>
          <View className="h-3 bg-border rounded-full mt-4 w-full overflow-hidden">
            <View className="h-full rounded-full bg-accent-water" style={{ width: `${progress}%` }} />
          </View>
        </View>

        {/* Quick Add */}
        <Text className="text-text font-bold text-base mb-3">Quick Add</Text>
        <View className="flex-row gap-3 mb-6">
          {QUICK_ADD.map((amount) => (
            <TouchableOpacity
              key={amount}
              className="flex-1 bg-accent-water/10 border border-accent-water/30 rounded-xl py-4 items-center"
              onPress={() => handleQuickAdd(amount)}
              activeOpacity={0.7}
            >
              <Text className="text-accent-water font-bold text-lg">{amount}ml</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Today's Logs */}
        <Text className="text-text font-bold text-base mb-3">Today's Entries</Text>
        {(logs ?? []).length === 0 ? (
          <View className="bg-surface rounded-2xl p-6 border border-border items-center">
            <Text className="text-text-secondary">No water logged yet</Text>
          </View>
        ) : (
          (logs ?? []).map((log) => (
            <TouchableOpacity
              key={log._id}
              className="bg-surface rounded-xl p-4 mb-2 border border-border flex-row justify-between items-center"
              onPress={() => handleDeleteLog(log._id)}
              activeOpacity={0.7}
            >
              <View>
                <Text className="text-text font-bold">{log.amountMl} ml</Text>
                <Text className="text-text-muted text-xs">
                  {new Date(log.loggedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </Text>
              </View>
              <Text className="text-red-400 text-sm">Delete</Text>
            </TouchableOpacity>
          ))
        )}

        <View className="h-8" />
      </ScrollView>
    </SafeAreaView>
  );
}
