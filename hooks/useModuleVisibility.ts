import type { ModuleId } from "@/constants/modules";
import { api } from "@/convex/_generated/api";
import { useMutation } from "convex/react";
import { useCallback } from "react";
import { useCurrentUser } from "./useCurrentUser";

export function useModuleVisibility() {
  const { user } = useCurrentUser();
  const updateModules = useMutation(api.users.updateVisibleModules);

  const visibleModules = (user?.visibleModules ?? []) as ModuleId[];

  const isVisible = useCallback(
    (moduleId: ModuleId) => visibleModules.includes(moduleId),
    [visibleModules],
  );

  const toggleModule = useCallback(
    async (moduleId: ModuleId) => {
      if (!user?._id) return;
      const updated = isVisible(moduleId)
        ? visibleModules.filter((id) => id !== moduleId)
        : [...visibleModules, moduleId];
      await updateModules({
        userId: user._id,
        visibleModules: updated,
      });
    },
    [user?._id, visibleModules, isVisible, updateModules],
  );

  return {
    visibleModules,
    isVisible,
    toggleModule,
  };
}
