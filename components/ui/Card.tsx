import React from "react";
import { View, type ViewStyle } from "react-native";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  style?: ViewStyle;
}

export function Card({ children, className = "", style }: CardProps) {
  return (
    <View
      className={`bg-surface rounded-2xl p-5 border border-border ${className}`}
      style={style}
    >
      {children}
    </View>
  );
}
