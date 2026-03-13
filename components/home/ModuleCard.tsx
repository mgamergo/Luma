import type { IoniconsName } from "@/constants/modules";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

interface ModuleCardProps {
  icon: IoniconsName;
  label: string;
  description: string;
  color: string;
  onPress: () => void;
}

export function ModuleCard({
  icon,
  label,
  description,
  color,
  onPress,
}: ModuleCardProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.65}
      className="flex-1 min-w-[45%] m-1.5"
    >
      <View
        className="rounded-2xl p-5 border border-border"
        style={{ backgroundColor: `${color}08` }}
      >
        {/* Icon container with subtle glow */}
        <View
          className="w-11 h-11 rounded-xl items-center justify-center mb-4"
          style={{ backgroundColor: `${color}18` }}
        >
          <Ionicons name={icon} size={22} color={color} />
        </View>
        <Text className="text-text font-semibold text-[15px] mb-1">
          {label}
        </Text>
        <Text className="text-text-muted text-xs leading-4">{description}</Text>
      </View>
    </TouchableOpacity>
  );
}
