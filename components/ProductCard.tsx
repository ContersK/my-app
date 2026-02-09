import React, { memo } from "react";
import { View, Text } from "react-native";
import FontAwesome from "@expo/vector-icons/FontAwesome";

import type { ProductWithCategory, AppSettings } from "@/types/database";
import { calculatePrice, formatBRL, formatUSD } from "@/lib/price";

// ============================================
// ProductCard — Card de produto com preço dinâmico
// ============================================

interface ProductCardProps {
  product: ProductWithCategory;
  settings: AppSettings;
}

function ProductCardComponent({ product, settings }: ProductCardProps) {
  const price = calculatePrice(product.base_price_usd, settings);
  const categoryName = product.categories?.name ?? "Sem categoria";
  const categoryIcon = (product.categories?.icon ??
    "cube") as React.ComponentProps<typeof FontAwesome>["name"];

  return (
    <View
      className="mx-4 mb-3 rounded-2xl bg-white p-4 shadow-sm dark:bg-slate-800"
      style={{
        marginHorizontal: 16,
        marginBottom: 12,
        borderRadius: 16,
        backgroundColor: "#fff",
        padding: 16,
        shadowColor: "#000",
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
      }}
    >
      {/* Header: Ícone + Nome */}
      <View
        className="mb-3 flex-row items-center"
        style={{ marginBottom: 12, flexDirection: "row", alignItems: "center" }}
      >
        <View
          className="mr-3 h-10 w-10 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900"
          style={{
            marginRight: 12,
            height: 40,
            width: 40,
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 20,
            backgroundColor: "#dbeafe",
          }}
        >
          <FontAwesome name={categoryIcon} size={18} color="#2563eb" />
        </View>

        <View className="flex-1" style={{ flex: 1 }}>
          <Text
            className="text-base font-bold text-slate-900 dark:text-white"
            style={{ fontSize: 16, fontWeight: "700", color: "#0f172a" }}
            numberOfLines={1}
          >
            {product.name}
          </Text>
          <Text
            className="text-xs text-slate-500 dark:text-slate-400"
            style={{ fontSize: 12, color: "#64748b" }}
          >
            {categoryName}
          </Text>
        </View>

        {/* Badge de estoque */}
        <View
          className={`rounded-full px-2 py-0.5 ${
            product.in_stock
              ? "bg-green-100 dark:bg-green-900"
              : "bg-red-100 dark:bg-red-900"
          }`}
          style={{
            borderRadius: 99,
            paddingHorizontal: 8,
            paddingVertical: 2,
            backgroundColor: product.in_stock ? "#dcfce7" : "#fee2e2",
          }}
        >
          <Text
            className={`text-xs font-medium ${
              product.in_stock
                ? "text-green-700 dark:text-green-300"
                : "text-red-700 dark:text-red-300"
            }`}
            style={{
              fontSize: 12,
              fontWeight: "500",
              color: product.in_stock ? "#15803d" : "#b91c1c",
            }}
          >
            {product.in_stock ? "Em estoque" : "Indisponível"}
          </Text>
        </View>
      </View>

      {/* Preços */}
      <View
        className="flex-row items-end justify-between border-t border-slate-100 pt-3 dark:border-slate-700"
        style={{
          flexDirection: "row",
          alignItems: "flex-end",
          justifyContent: "space-between",
          borderTopWidth: 1,
          borderTopColor: "#f1f5f9",
          paddingTop: 12,
        }}
      >
        {/* Preço USD (secundário) */}
        <View>
          <Text
            className="text-xs text-slate-400 dark:text-slate-500"
            style={{ fontSize: 12, color: "#94a3b8" }}
          >
            Custo base
          </Text>
          <Text
            className="text-sm text-slate-500 dark:text-slate-400"
            style={{ fontSize: 14, color: "#64748b" }}
          >
            {formatUSD(price.base_usd)}
          </Text>
        </View>

        {/* Preço BRL Final (destaque) */}
        <View className="items-end" style={{ alignItems: "flex-end" }}>
          <Text
            className="text-xs text-slate-400 dark:text-slate-500"
            style={{ fontSize: 12, color: "#94a3b8" }}
          >
            Preço final
          </Text>
          <Text
            className="text-xl font-extrabold text-green-600 dark:text-green-400"
            style={{ fontSize: 22, fontWeight: "800", color: "#16a34a" }}
          >
            {formatBRL(price.final_price_brl)}
          </Text>
        </View>
      </View>

      {/* Breakdown (detalhes) */}
      <View
        className="mt-2 flex-row justify-between"
        style={{
          marginTop: 8,
          flexDirection: "row",
          justifyContent: "space-between",
        }}
      >
        <Text
          className="text-[10px] text-slate-400 dark:text-slate-500"
          style={{ fontSize: 10, color: "#94a3b8" }}
        >
          Custo: {formatBRL(price.cost_brl)}
        </Text>
        <Text
          className="text-[10px] text-slate-400 dark:text-slate-500"
          style={{ fontSize: 10, color: "#94a3b8" }}
        >
          + Entrega: {formatBRL(price.with_delivery_brl)}
        </Text>
      </View>
    </View>
  );
}

export const ProductCard = memo(ProductCardComponent);
