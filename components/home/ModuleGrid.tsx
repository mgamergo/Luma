import { MODULES, type ModuleId } from "@/constants/modules";
import { useRouter } from "expo-router";
import React from "react";
import { FlatList, Text, View } from "react-native";
import { ModuleCard } from "./ModuleCard";

interface ModuleGridProps {
  visibleModules: ModuleId[];
}

export function ModuleGrid({ visibleModules }: ModuleGridProps) {
  const router = useRouter();

  const filteredModules = MODULES.filter((m) => visibleModules.includes(m.id));

  return (
    <FlatList
      data={filteredModules}
      numColumns={2}
      keyExtractor={(item) => item.id}
      ListHeaderComponent={
        <View className="px-6 mb-2">
          <Text className="text-text-muted text-xs uppercase tracking-wider">
            Your modules
          </Text>
        </View>
      }
      contentContainerClassName="px-3 pb-6"
      columnWrapperClassName="mb-0.5"
      renderItem={({ item }) => (
        <ModuleCard
          icon={item.icon}
          label={item.label}
          description={item.description}
          color={item.color}
          onPress={() => router.push(item.route as any)}
        />
      )}
      showsVerticalScrollIndicator={false}
    />
  );
}
