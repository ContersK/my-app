import FontAwesome from "@expo/vector-icons/FontAwesome";
import { useRouter } from "expo-router";
import React, { useCallback, useMemo, useState } from "react";
import { FlatList, Pressable, RefreshControl, Text, View } from "react-native";

import { CategoryFilter } from "@/components/CategoryFilter";
import { ProductCard } from "@/components/ProductCard";
import { RateEditor } from "@/components/RateEditor";
import { SearchBar } from "@/components/SearchBar";
import {
  ConnectionBanner,
  EmptyState,
  OfflineBanner,
} from "@/components/StateViews";
import { useCategories, useProducts } from "@/hooks/useProducts";
import { useSettings } from "@/hooks/useSettings";
import type { AppSettings, ProductWithCategory } from "@/types/database";

// ============================================
// Tela Principal — Catálogo de Produtos
// ============================================

export default function CatalogScreen() {
  const router = useRouter();

  // Filtros controlados
  const [search, setSearch] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(
    null,
  );

  // Debounced search: filtra via Supabase query
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const debounceRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleSearchChange = useCallback((text: string) => {
    setSearch(text);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setDebouncedSearch(text);
    }, 400);
  }, []);

  // Queries com filtros (feitos via Supabase, não local)
  const {
    data: products = [],
    error: productsError,
    refetch: refetchProducts,
    isFetching: productsFetching,
    isStale: productsStale,
  } = useProducts({
    search: debouncedSearch,
    categoryId: selectedCategoryId,
  });

  const { data: categories = [] } = useCategories();

  const {
    data: settings,
    error: settingsError,
    refetch: refetchSettings,
  } = useSettings();

  // Pull-to-refresh
  const handleRefresh = useCallback(() => {
    refetchProducts();
    refetchSettings();
  }, [refetchProducts, refetchSettings]);

  const connectionError = productsError || settingsError;
  const isOffline = productsStale && !productsFetching && products.length > 0;

  // Navegar para formulário de criação
  const handleAddProduct = useCallback(() => {
    router.push("/product/form");
  }, [router]);

  // Navegar para formulário de edição
  const handleEditProduct = useCallback(
    (product: ProductWithCategory) => {
      router.push({
        pathname: "/product/form",
        params: {
          id: product.id,
          name: product.name,
          category_id: product.category_id ?? "",
          base_price_usd: product.base_price_usd.toString(),
          image_url: product.image_url ?? "",
          in_stock: product.in_stock.toString(),
        },
      });
    },
    [router],
  );

  // Render item com tipagem
  const renderItem = useCallback(
    ({ item }: { item: ProductWithCategory }) => (
      <Pressable onPress={() => handleEditProduct(item)}>
        <ProductCard product={item} settings={settings as AppSettings} />
      </Pressable>
    ),
    [settings, handleEditProduct],
  );

  const keyExtractor = useCallback((item: ProductWithCategory) => item.id, []);

  // Header da lista
  const ListHeader = useMemo(
    () => (
      <View style={{ paddingTop: 16, paddingBottom: 8 }}>
        <OfflineBanner visible={isOffline} />
        {connectionError ? (
          <ConnectionBanner message={(connectionError as Error).message} />
        ) : null}
        <RateEditor />
        <SearchBar value={search} onChangeText={handleSearchChange} />
        <CategoryFilter
          categories={categories}
          selectedId={selectedCategoryId}
          onSelect={setSelectedCategoryId}
        />
        <View
          style={{
            marginHorizontal: 16,
            marginBottom: 8,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Text style={{ fontSize: 12, color: "#94a3b8" }}>
            {products.length} {products.length === 1 ? "produto" : "produtos"}
          </Text>
        </View>
      </View>
    ),
    [
      isOffline,
      connectionError,
      search,
      handleSearchChange,
      categories,
      selectedCategoryId,
      products.length,
    ],
  );

  return (
    <View style={{ flex: 1, backgroundColor: "#f8fafc" }}>
      <FlatList
        data={products}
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

      {/* FAB — Botão flutuante de adicionar */}
      <Pressable
        onPress={handleAddProduct}
        style={{
          position: "absolute",
          bottom: 24,
          right: 20,
          width: 56,
          height: 56,
          borderRadius: 28,
          backgroundColor: "#2563eb",
          alignItems: "center",
          justifyContent: "center",
          shadowColor: "#2563eb",
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.3,
          shadowRadius: 8,
          elevation: 6,
        }}
      >
        <FontAwesome name="plus" size={22} color="#fff" />
      </Pressable>
    </View>
  );
}
