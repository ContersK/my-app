import React from "react";
import { View, Text, TextInput, Pressable } from "react-native";
import FontAwesome from "@expo/vector-icons/FontAwesome";

// ============================================
// SearchBar — Barra de busca simples
// ============================================

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
}

export function SearchBar({ value, onChangeText }: SearchBarProps) {
  return (
    <View
      className="mx-4 mb-3 flex-row items-center rounded-xl bg-slate-100 px-3 py-2 dark:bg-slate-700"
      style={{
        marginHorizontal: 16,
        marginBottom: 12,
        flexDirection: "row",
        alignItems: "center",
        borderRadius: 12,
        backgroundColor: "#f1f5f9",
        paddingHorizontal: 12,
        paddingVertical: 8,
      }}
    >
      <FontAwesome name="search" size={14} color="#94a3b8" />
      <TextInput
        className="ml-2 flex-1 text-sm text-slate-900 dark:text-white"
        style={{
          marginLeft: 8,
          flex: 1,
          fontSize: 14,
          color: "#0f172a",
          outlineStyle: "none" as any,
        }}
        placeholder="Buscar produto..."
        placeholderTextColor="#94a3b8"
        value={value}
        onChangeText={onChangeText}
        autoCapitalize="none"
        autoCorrect={false}
      />
      {value.length > 0 ? (
        <Pressable onPress={() => onChangeText("")}>
          <FontAwesome name="times-circle" size={16} color="#94a3b8" />
        </Pressable>
      ) : null}
    </View>
  );
}
