import { MODULES } from "@/constants/modules";
import { Colors } from "@/constants/theme";
import { useModuleVisibility } from "@/hooks/useModuleVisibility";
import { useTheme } from "@/hooks/useTheme";
import { useAuth, useUser } from "@clerk/clerk-expo";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import {
  Image,
  ScrollView,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const THEME_OPTIONS: Array<{
  label: string;
  value: "light" | "dark" | "system";
  icon: keyof typeof Ionicons.glyphMap;
}> = [
  { label: "Light", value: "light", icon: "sunny" },
  { label: "Dark", value: "dark", icon: "moon" },
  { label: "System", value: "system", icon: "phone-portrait-outline" },
];

export default function ProfileScreen() {
  const { signOut } = useAuth();
  const { user } = useUser();
  const router = useRouter();
  const { visibleModules, toggleModule } = useModuleVisibility();
  const { themeMode, setThemeMode, isDark } = useTheme();

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="px-6 pt-6 pb-2">
          <Text className="text-text text-[26px] font-bold tracking-tight">
            Profile
          </Text>
        </View>

        {/* User Card */}
        <View className="mx-6 mt-4 mb-6 rounded-2xl p-6 border border-border bg-surface">
          <View className="flex-row items-center">
            {user?.imageUrl ? (
              <Image
                source={{ uri: user.imageUrl }}
                className="w-14 h-14 rounded-full"
              />
            ) : (
              <View className="w-14 h-14 rounded-full bg-primary-dim items-center justify-center">
                <Ionicons name="person" size={22} color="#8b5cf6" />
              </View>
            )}
            <View className="ml-4 flex-1">
              <Text className="text-text text-lg font-semibold">
                {user?.fullName ?? "User"}
              </Text>
              <Text className="text-text-muted text-[13px] mt-0.5">
                {user?.primaryEmailAddress?.emailAddress}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#4a4a64" />
          </View>
        </View>

        {/* Module Visibility */}
        <View className="mx-6 mb-6">
          <Text className="text-text-secondary text-xs uppercase tracking-wider mb-3 ml-1">
            Modules
          </Text>
          <View className="bg-surface rounded-2xl border border-border overflow-hidden">
            {MODULES.map((module, index) => (
              <View
                key={module.id}
                className={`flex-row items-center justify-between px-4 py-3.5 ${
                  index < MODULES.length - 1 ? "border-b border-border" : ""
                }`}
              >
                <View className="flex-row items-center gap-3">
                  <View
                    className="w-8 h-8 rounded-lg items-center justify-center"
                    style={{ backgroundColor: `${module.color}18` }}
                  >
                    <Ionicons
                      name={module.icon}
                      size={16}
                      color={module.color}
                    />
                  </View>
                  <Text className="text-text text-[15px]">{module.label}</Text>
                </View>
                <Switch
                  value={visibleModules.includes(module.id)}
                  onValueChange={() => toggleModule(module.id)}
                  trackColor={{
                    false: Colors.border,
                    true: Colors.primary,
                  }}
                  thumbColor="#fff"
                />
              </View>
            ))}
          </View>
        </View>

        {/* Appearance */}
        <View className="mx-6 mb-6">
          <Text className="text-text-secondary text-xs uppercase tracking-wider mb-3 ml-1">
            Appearance
          </Text>
          <View className="flex-row gap-2">
            {THEME_OPTIONS.map((opt) => (
              <TouchableOpacity
                key={opt.value}
                className={`flex-1 rounded-xl py-3.5 items-center border ${
                  themeMode === opt.value
                    ? "bg-primary/15 border-primary/50"
                    : "bg-surface border-border"
                }`}
                onPress={() => setThemeMode(opt.value)}
                activeOpacity={0.6}
              >
                <Ionicons
                  name={opt.icon}
                  size={18}
                  color={
                    themeMode === opt.value
                      ? "#8b5cf6"
                      : isDark
                        ? "#8888a0"
                        : "#6b6b80"
                  }
                />
                <Text
                  className={`text-xs mt-1 ${
                    themeMode === opt.value
                      ? "text-primary font-bold"
                      : "text-text-secondary"
                  }`}
                >
                  {opt.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Settings */}
        <View className="mx-6 mb-6">
          <Text className="text-text-secondary text-xs uppercase tracking-wider mb-3 ml-1">
            Settings
          </Text>
          <View className="bg-surface rounded-2xl border border-border overflow-hidden">
            <TouchableOpacity
              className="flex-row items-center justify-between px-4 py-3.5 border-b border-border"
              onPress={() => router.push("/profile/macro-targets" as any)}
              activeOpacity={0.6}
            >
              <View className="flex-row items-center gap-3">
                <View className="w-8 h-8 rounded-lg bg-primary-dim items-center justify-center">
                  <Ionicons
                    name="nutrition-outline"
                    size={16}
                    color="#8b5cf6"
                  />
                </View>
                <View>
                  <Text className="text-text text-[15px]">Macro Targets</Text>
                  <Text className="text-text-muted text-[11px] mt-0.5">
                    Calories & nutrition goals
                  </Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={14} color="#4a4a64" />
            </TouchableOpacity>
            <TouchableOpacity
              className="flex-row items-center justify-between px-4 py-3.5"
              onPress={() => router.push("/profile/workout-settings" as any)}
              activeOpacity={0.6}
            >
              <View className="flex-row items-center gap-3">
                <View className="w-8 h-8 rounded-lg bg-primary-dim items-center justify-center">
                  <Ionicons name="settings-outline" size={16} color="#8b5cf6" />
                </View>
                <View>
                  <Text className="text-text text-[15px]">
                    Workout Settings
                  </Text>
                  <Text className="text-text-muted text-[11px] mt-0.5">
                    Units, barbell weight, plates
                  </Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={14} color="#4a4a64" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Sign Out */}
        <View className="mx-6 mb-12">
          <TouchableOpacity
            className="rounded-2xl py-3.5 items-center border border-border"
            style={{ backgroundColor: "rgba(248, 113, 113, 0.06)" }}
            onPress={() => signOut()}
            activeOpacity={0.6}
          >
            <View className="flex-row items-center gap-2">
              <Ionicons name="log-out-outline" size={16} color="#f87171" />
              <Text className="text-red-400 font-medium text-[15px]">
                Sign Out
              </Text>
            </View>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
