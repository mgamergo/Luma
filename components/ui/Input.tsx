import React from "react";
import { Text, TextInput, View, type TextInputProps } from "react-native";

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
}

export function Input({ label, error, ...props }: InputProps) {
  return (
    <View>
      {label ? (
        <Text className="text-text-secondary text-xs mb-2 ml-0.5 uppercase tracking-wider">
          {label}
        </Text>
      ) : null}
      <TextInput
        className={`bg-surface border rounded-xl px-4 py-3.5 text-text text-[15px] ${
          error ? "border-red-500" : "border-border"
        }`}
        placeholderTextColor="#4a4a64"
        {...props}
      />
      {error ? (
        <Text className="text-red-400 text-[11px] mt-1 ml-0.5">{error}</Text>
      ) : null}
    </View>
  );
}
