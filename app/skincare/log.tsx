import { ScreenHeader } from "@/components/ui/ScreenHeader";
import React from "react";
import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function SkincareLog() {
  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <ScreenHeader title="Skincare Log" subtitle="Routine history" />
      <View className="flex-1 px-6">
        <View className="bg-surface rounded-2xl p-6 border border-border items-center">
          <Text className="text-text-secondary">
            Log your skincare routine completion from the main skincare screen.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}
