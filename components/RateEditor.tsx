import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ActivityIndicator,
} from "react-native";
import FontAwesome from "@expo/vector-icons/FontAwesome";

import { useSettings, useUpdateUsdRate } from "@/hooks/useSettings";

// ============================================
// RateEditor — Editor rápido da cotação USD
// ============================================

export function RateEditor() {
  const { data: settings } = useSettings();
  const updateRate = useUpdateUsdRate();

  const [isEditing, setIsEditing] = useState(false);
  const [inputValue, setInputValue] = useState("");

  const currentRate = settings?.usd_rate ?? 0;

  const handleStartEdit = useCallback(() => {
    setInputValue(currentRate.toFixed(2));
    setIsEditing(true);
  }, [currentRate]);

  const handleCancel = useCallback(() => {
    setIsEditing(false);
    setInputValue("");
  }, []);

  const handleSave = useCallback(() => {
    const parsed = parseFloat(inputValue.replace(",", "."));
    if (isNaN(parsed) || parsed <= 0) return;

    updateRate.mutate(parsed);
    setIsEditing(false);
    setInputValue("");
  }, [inputValue, updateRate]);

  return (
    <View
      className="mx-4 mb-4 rounded-2xl bg-blue-600 p-4 dark:bg-blue-800"
      style={{
        marginHorizontal: 16,
        marginBottom: 16,
        borderRadius: 16,
        backgroundColor: "#2563eb",
        padding: 16,
      }}
    >
      <View
        className="flex-row items-center justify-between"
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        {/* Label */}
        <View
          className="flex-row items-center"
          style={{ flexDirection: "row", alignItems: "center" }}
        >
          <FontAwesome name="dollar" size={16} color="#fbbf24" />
          <Text
            className="ml-2 text-sm font-medium text-blue-100"
            style={{
              marginLeft: 8,
              fontSize: 14,
              fontWeight: "500",
              color: "#dbeafe",
            }}
          >
            Cotação do Dólar
          </Text>
        </View>

        {/* Margens */}
        <View className="flex-row" style={{ flexDirection: "row" }}>
          <View
            className="mr-2 rounded-full bg-blue-500 px-2 py-0.5 dark:bg-blue-700"
            style={{
              marginRight: 8,
              borderRadius: 99,
              backgroundColor: "#3b82f6",
              paddingHorizontal: 8,
              paddingVertical: 2,
            }}
          >
            <Text
              className="text-[10px] text-blue-100"
              style={{ fontSize: 10, color: "#dbeafe" }}
            >
              Entrega: {((settings?.delivery_margin ?? 0) * 100).toFixed(0)}%
            </Text>
          </View>
          <View
            className="rounded-full bg-blue-500 px-2 py-0.5 dark:bg-blue-700"
            style={{
              borderRadius: 99,
              backgroundColor: "#3b82f6",
              paddingHorizontal: 8,
              paddingVertical: 2,
            }}
          >
            <Text
              className="text-[10px] text-blue-100"
              style={{ fontSize: 10, color: "#dbeafe" }}
            >
              Lucro: {((settings?.profit_margin ?? 0) * 100).toFixed(0)}%
            </Text>
          </View>
        </View>
      </View>

      {/* Valor / Editor */}
      <View
        className="mt-3 flex-row items-center"
        style={{ marginTop: 12, flexDirection: "row", alignItems: "center" }}
      >
        {isEditing ? (
          <>
            <Text
              className="mr-2 text-lg font-bold text-white"
              style={{
                marginRight: 8,
                fontSize: 18,
                fontWeight: "700",
                color: "#fff",
              }}
            >
              R$
            </Text>
            <TextInput
              className="mr-3 flex-1 rounded-lg bg-white/20 px-3 py-2 text-lg font-bold text-white"
              value={inputValue}
              onChangeText={setInputValue}
              keyboardType="decimal-pad"
              autoFocus
              selectTextOnFocus
              placeholder="0.00"
              placeholderTextColor="rgba(255,255,255,0.4)"
            />
            <Pressable
              onPress={handleSave}
              disabled={updateRate.isPending}
              className="mr-2 rounded-lg bg-green-500 px-4 py-2 active:bg-green-600"
            >
              {updateRate.isPending ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <FontAwesome name="check" size={16} color="#fff" />
              )}
            </Pressable>
            <Pressable
              onPress={handleCancel}
              className="rounded-lg bg-white/20 px-4 py-2 active:bg-white/30"
            >
              <FontAwesome name="times" size={16} color="#fff" />
            </Pressable>
          </>
        ) : (
          <>
            <Text
              className="flex-1 text-3xl font-extrabold text-white"
              style={{
                flex: 1,
                fontSize: 30,
                fontWeight: "800",
                color: "#fff",
              }}
            >
              R$ {currentRate.toFixed(2)}
            </Text>
            <Pressable
              onPress={handleStartEdit}
              className="rounded-lg bg-white/20 px-4 py-2 active:bg-white/30"
              style={{
                borderRadius: 8,
                backgroundColor: "rgba(255,255,255,0.2)",
                paddingHorizontal: 16,
                paddingVertical: 8,
              }}
            >
              <FontAwesome name="pencil" size={16} color="#fff" />
            </Pressable>
          </>
        )}
      </View>
    </View>
  );
}
