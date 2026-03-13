import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { useLocalSearchParams } from "expo-router";
import React from "react";
import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function StudyEntryDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <ScreenHeader title="Study Topic" />
      <View className="flex-1 px-6">
        <View className="bg-surface rounded-2xl p-6 border border-border items-center">
          <Text className="text-text-secondary">
            Topic details and daily log entries will appear here
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}
