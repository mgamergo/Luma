import { Colors } from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  rightAction?: React.ReactNode;
}

export function ScreenHeader({
  title,
  subtitle,
  rightAction,
}: ScreenHeaderProps) {
  const router = useRouter();

  return (
    <View className="flex-row items-center justify-between px-6 pt-4 pb-4">
      <View className="flex-row items-center flex-1">
        <TouchableOpacity
          onPress={() => router.back()}
          className="w-10 h-10 rounded-xl bg-surface items-center justify-center border border-border mr-3"
          activeOpacity={0.7}
        >
          <Ionicons
            name="chevron-back"
            size={20}
            color={Colors.textSecondary}
          />
        </TouchableOpacity>
        <View className="flex-1">
          <Text className="text-text text-xl font-bold">{title}</Text>
          {subtitle ? (
            <Text className="text-text-secondary text-xs mt-0.5">
              {subtitle}
            </Text>
          ) : null}
        </View>
      </View>
      {rightAction ? rightAction : null}
    </View>
  );
}
