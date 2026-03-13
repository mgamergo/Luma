import { useRouter } from "expo-router";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function MacroSetupScreen() {
  const router = useRouter();

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="flex-1 justify-center items-center px-8">
        <Text className="text-4xl mb-4">🍎</Text>
        <Text className="text-text text-2xl font-bold text-center mb-3">
          Set Up Your Macros
        </Text>
        <Text className="text-text-secondary text-center text-base mb-8">
          We'll calculate your daily calorie and macro targets based on your
          info.
        </Text>
        <Text className="text-text-muted text-center text-sm mb-8">
          Full macro onboarding wizard coming soon. For now, you can set targets
          from the Macro module settings.
        </Text>
        <TouchableOpacity
          className="bg-primary rounded-2xl py-4 px-12"
          onPress={() => router.replace("/(tabs)" as any)}
          activeOpacity={0.8}
        >
          <Text className="text-white font-bold text-lg">Continue to App</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
