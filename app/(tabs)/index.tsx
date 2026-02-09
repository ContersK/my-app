import React, { useMemo, useState, useCallback } from "react";
import { FlatList, RefreshControl, View, Text } from "react-native";

import { useProducts } from "@/hooks/useProducts";
import { useSettings } from "@/hooks/useSettings";
import { RateEditor } from "@/components/RateEditor";
import { ProductCard } from "@/components/ProductCard";
import { SearchBar } from "@/components/SearchBar";
import {
  EmptyState,
  OfflineBanner,
  ConnectionBanner,
} from "@/components/StateViews";
import type { ProductWithCategory, AppSettings } from "@/types/database";

// ============================================
// Tela Principal — Catálogo de Produtos
// ============================================

export default function CatalogScreen() {
  const {
    data: products = [],
    error: productsError,
    refetch: refetchProducts,
    isFetching: productsFetching,
    isStale: productsStale,
  } = useProducts();

  const {
    data: settings,
    error: settingsError,
    refetch: refetchSettings,
  } = useSettings();

  const [search, setSearch] = useState("");

  // Filtro de busca local
  const filteredProducts = useMemo(() => {
    if (!products.length) return [];
    if (!search.trim()) return products;

    const term = search.toLowerCase().trim();
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(term) ||
        (p.categories?.name.toLowerCase().includes(term) ?? false),
    );
  }, [products, search]);

  // Pull-to-refresh
  const handleRefresh = useCallback(() => {
    refetchProducts();
    refetchSettings();
  }, [refetchProducts, refetchSettings]);

  const connectionError = productsError || settingsError;
  const isOffline = productsStale && !productsFetching && products.length > 0;

  // Render item com tipagem
  const renderItem = useCallback(
    ({ item }: { item: ProductWithCategory }) => (
      <ProductCard product={item} settings={settings as AppSettings} />
    ),
    [settings],
  );

  const keyExtractor = useCallback((item: ProductWithCategory) => item.id, []);

  // Header da lista (erro + RateEditor + Search + Contador)
  const ListHeader = useMemo(
    () => (
      <View style={{ paddingTop: 16, paddingBottom: 8 }}>
        <OfflineBanner visible={isOffline} />
        {connectionError ? (
          <ConnectionBanner message={(connectionError as Error).message} />
        ) : null}
        <RateEditor />
        <SearchBar value={search} onChangeText={setSearch} />
        <View
          className="mx-4 mb-2 flex-row items-center justify-between"
          style={{
            marginHorizontal: 16,
            marginBottom: 8,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Text
            className="text-xs text-slate-400 dark:text-slate-500"
            style={{ fontSize: 12, color: "#94a3b8" }}
          >
            {filteredProducts.length}{" "}
            {filteredProducts.length === 1 ? "produto" : "produtos"}
          </Text>
        </View>
      </View>
    ),
    [isOffline, connectionError, search, filteredProducts.length],
  );

  return (
    <View
      className="flex-1 bg-slate-50 dark:bg-slate-900"
      style={{ flex: 1, backgroundColor: "#f8fafc" }}
    >
      <FlatList
        data={filteredProducts}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        ListHeaderComponent={ListHeader}
        ListEmptyComponent={<EmptyState />}
        contentContainerStyle={{ paddingBottom: 32 }}
        refreshControl={
          <RefreshControl
            refreshing={productsFetching}
            onRefresh={handleRefresh}
            tintColor="#2563eb"
            colors={["#2563eb"]}
          />
        }
        showsVerticalScrollIndicator={false}
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={5}
      />
    </View>
  );
}
