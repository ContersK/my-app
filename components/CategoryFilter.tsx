import type { CategoryRow } from "@/types/database";
import React, { memo } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";

// ============================================
// CategoryFilter — Pílulas horizontais de categorias
// ============================================

interface CategoryFilterProps {
  categories: CategoryRow[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
}

function CategoryFilterComponent({
  categories,
  selectedId,
  onSelect,
}: CategoryFilterProps) {
  if (!categories.length) return null;

  return (
    <View style={{ marginBottom: 12 }}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}
      >
        {/* Chip "Todos" */}
        <Pressable
          onPress={() => onSelect(null)}
          style={{
            paddingHorizontal: 14,
            paddingVertical: 6,
            borderRadius: 99,
            backgroundColor: selectedId === null ? "#2563eb" : "#f1f5f9",
            borderWidth: 1,
            borderColor: selectedId === null ? "#2563eb" : "#e2e8f0",
          }}
        >
          <Text
            style={{
              fontSize: 13,
              fontWeight: "600",
              color: selectedId === null ? "#fff" : "#475569",
            }}
          >
            Todos
          </Text>
        </Pressable>

        {/* Chip de cada categoria */}
        {categories.map((cat) => {
          const isActive = selectedId === cat.id;
          return (
            <Pressable
              key={cat.id}
              onPress={() => onSelect(isActive ? null : cat.id)}
              style={{
                paddingHorizontal: 14,
                paddingVertical: 6,
                borderRadius: 99,
                backgroundColor: isActive ? "#2563eb" : "#f1f5f9",
                borderWidth: 1,
                borderColor: isActive ? "#2563eb" : "#e2e8f0",
              }}
            >
              <Text
                style={{
                  fontSize: 13,
                  fontWeight: "600",
                  color: isActive ? "#fff" : "#475569",
                }}
              >
                {cat.name}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

export const CategoryFilter = memo(CategoryFilterComponent);
