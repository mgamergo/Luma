import { ModuleGrid } from "@/components/home/ModuleGrid";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function HomeScreen() {
  const { user, isLoading } = useCurrentUser();

  const firstName = user?.name?.split(" ")[0];

  const visibleModules = (user?.visibleModules ?? [
    "macro",
    "workout",
    "steps",
    "water",
    "skincare",
    "dsa",
    "study",
  ]) as any;

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      {/* Header */}
      <View className="px-6 pt-6 pb-5">
        <View className="flex-row items-center justify-between">
          <View>
            <Text className="text-text-muted text-xs uppercase tracking-wider mb-1">
              {new Date().toLocaleDateString("en-US", {
                weekday: "long",
                month: "short",
                day: "numeric",
              })}
            </Text>
            <Text className="text-text text-[26px] font-bold tracking-tight">
              {firstName ? `Hey, ${firstName}` : "Welcome"}
            </Text>
          </View>
          <View className="w-10 h-10 rounded-xl bg-surface items-center justify-center border border-border">
            <Ionicons name="moon" size={18} color="#8b5cf6" />
          </View>
        </View>
      </View>

      {/* Module Grid */}
      <ModuleGrid visibleModules={visibleModules} />
    </SafeAreaView>
  );
}
