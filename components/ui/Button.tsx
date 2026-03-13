import React from "react";
import {
  ActivityIndicator,
  Text,
  TouchableOpacity,
  type ViewStyle,
} from "react-native";

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  loading?: boolean;
  disabled?: boolean;
  className?: string;
  style?: ViewStyle;
}

const variantStyles = {
  primary: {
    container: "bg-primary",
    text: "text-white",
  },
  secondary: {
    container: "bg-surface border border-border",
    text: "text-text",
  },
  ghost: {
    container: "bg-transparent",
    text: "text-primary",
  },
  danger: {
    container: "border border-border",
    text: "text-red-400",
  },
};

export function Button({
  title,
  onPress,
  variant = "primary",
  loading = false,
  disabled = false,
  className = "",
}: ButtonProps) {
  const styles = variantStyles[variant];

  return (
    <TouchableOpacity
      className={`rounded-xl py-3.5 px-6 items-center ${styles.container} ${
        disabled ? "opacity-40" : ""
      } ${className}`}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.65}
    >
      {loading ? (
        <ActivityIndicator color="#fff" size="small" />
      ) : (
        <Text className={`font-semibold text-[15px] ${styles.text}`}>
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
}
