import React from "react";
import { View } from "react-native";

interface ProgressBarProps {
  progress: number; // 0-100
  color?: string;
  height?: number;
  className?: string;
}

export function ProgressBar({
  progress,
  color = "#8b5cf6",
  height = 6,
  className = "",
}: ProgressBarProps) {
  const clampedProgress = Math.min(Math.max(progress, 0), 100);

  return (
    <View
      className={`bg-border rounded-full overflow-hidden ${className}`}
      style={{ height }}
    >
      <View
        className="h-full rounded-full"
        style={{
          width: `${clampedProgress}%`,
          backgroundColor: color,
          opacity: 0.9,
        }}
      />
    </View>
  );
}
