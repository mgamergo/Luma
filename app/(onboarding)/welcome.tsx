import { useRouter } from "expo-router";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="flex-1 justify-center items-center px-8">
        <Text className="text-6xl mb-6">🌙</Text>
        <Text className="text-text text-3xl font-bold text-center mb-3">
          Welcome to Luma
        </Text>
        <Text className="text-text-secondary text-center text-base mb-12">
          Your personal life OS. Track macros, workouts, habits, and more — all
          in one place.
        </Text>
        <TouchableOpacity
          className="bg-primary rounded-2xl py-4 px-12"
          onPress={() => router.push("/(onboarding)/macro-setup" as any)}
          activeOpacity={0.8}
        >
          <Text className="text-white font-bold text-lg">Get Started</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
