import { useRouter } from "expo-router";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

export default function NotFoundScreen() {
  const router = useRouter();

  return (
    <View className="flex-1 bg-background items-center justify-center px-8">
      <Text className="text-5xl mb-4">🌙</Text>
      <Text className="text-text text-xl font-bold mb-2">Page Not Found</Text>
      <Text className="text-text-secondary text-center mb-6">
        This screen doesn't exist yet.
      </Text>
      <TouchableOpacity
        className="bg-primary rounded-xl py-3 px-8"
        onPress={() => router.replace("/(tabs)")}
        activeOpacity={0.8}
      >
        <Text className="text-white font-bold">Go Home</Text>
      </TouchableOpacity>
    </View>
  );
}
