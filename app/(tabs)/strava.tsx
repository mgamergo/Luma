import { Colors } from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";
import * as Linking from "expo-linking";
import React from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function StravaScreen() {
  const isConnected = false; // TODO: check user.stravaAccessToken

  const handleConnectStrava = () => {
    // Strava OAuth requires a registered app + redirect URI
    // For now, open Strava's API page for the user to see what's needed
    Linking.openURL("https://www.strava.com/settings/api");
  };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <ScrollView className="flex-1 px-6">
        <View className="pt-6 pb-5">
          <Text className="text-text text-2xl font-bold">Strava</Text>
          <Text className="text-text-secondary text-sm mt-1">
            Runs, rides & activities
          </Text>
        </View>

        {!isConnected ? (
          <View className="bg-surface rounded-2xl p-6 border border-border items-center">
            <View className="w-16 h-16 rounded-2xl bg-accent-strava/15 items-center justify-center mb-4">
              <Ionicons name="fitness" size={32} color={Colors.accent.strava} />
            </View>
            <Text className="text-text font-bold text-lg mb-2">Connect Strava</Text>
            <Text className="text-text-secondary text-center text-sm mb-6 leading-5">
              Link your Strava account to sync your runs, rides, and activities automatically.
            </Text>

            <TouchableOpacity
              onPress={handleConnectStrava}
              className="bg-accent-strava rounded-xl py-4 px-8 items-center w-full mb-3"
              activeOpacity={0.8}
            >
              <Text className="text-white font-bold text-base">Connect with Strava</Text>
            </TouchableOpacity>

            <Text className="text-text-muted text-xs text-center mt-2 leading-4">
              You'll be redirected to Strava to authorize access. Requires a Strava API application to be configured on the backend.
            </Text>
          </View>
        ) : (
          <View className="bg-surface rounded-2xl p-6 border border-border items-center">
            <Ionicons name="checkmark-circle" size={32} color={Colors.success} />
            <Text className="text-text font-bold text-lg mt-3">Connected</Text>
            <Text className="text-text-secondary text-sm mt-1">Your activities will sync automatically</Text>
          </View>
        )}

        {/* Info */}
        <View className="bg-surface rounded-2xl p-5 border border-border mt-4">
          <Text className="text-text font-bold mb-2">Setup Required</Text>
          <Text className="text-text-secondary text-sm leading-5">
            Strava OAuth integration needs:
          </Text>
          <View className="mt-3 gap-2">
            {[
              "Register a Strava API app at strava.com/settings/api",
              "Add Client ID & Secret as Convex env variables",
              "Configure the OAuth callback in convex/strava/",
            ].map((step, i) => (
              <View key={i} className="flex-row items-start">
                <Text className="text-accent-strava text-xs mr-2 mt-0.5">{i + 1}.</Text>
                <Text className="text-text-secondary text-xs flex-1 leading-4">{step}</Text>
              </View>
            ))}
          </View>
        </View>

        <View className="h-8" />
      </ScrollView>
    </SafeAreaView>
  );
}
