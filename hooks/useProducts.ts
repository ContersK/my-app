import { supabase } from "@/lib/supabase";
import type {
  CategoryRow,
  ProductFormData,
  ProductWithCategory,
} from "@/types/database";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

// ============================================
// Hook: useProducts
// Busca produtos do Supabase com categoria + CRUD
// ============================================

const PRODUCTS_QUERY_KEY = ["products"] as const;
const CATEGORIES_QUERY_KEY = ["categories"] as const;

// ============================================
// Fetch helpers
// ============================================

interface FetchProductsParams {
  search?: string;
  categoryId?: string | null;
}

/**
 * Busca produtos com filtros opcionais (feitos via query no Supabase).
 */
async function fetchProducts(
  params?: FetchProductsParams,
): Promise<ProductWithCategory[]> {
  let query = supabase
    .from("products")
    .select(
      `
      id,
      name,
      category_id,
      base_price_usd,
      image_url,
      in_stock,
      created_at,
      categories (name, icon)
    `,
    )
    .order("name", { ascending: true });

  // Filtro de busca por nome (ilike = case-insensitive)
  if (params?.search?.trim()) {
    query = query.ilike("name", `%${params.search.trim()}%`);
  }

  // Filtro por categoria
  if (params?.categoryId) {
    query = query.eq("category_id", params.categoryId);
  }

  const { data, error } = await query;

  if (error) throw error;

  return (data ?? []) as ProductWithCategory[];
}

/**
 * Busca todas as categorias.
 */
async function fetchCategories(): Promise<CategoryRow[]> {
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .order("name", { ascending: true });

  if (error) throw error;
  return (data ?? []) as CategoryRow[];
}

// ============================================
// Hooks de leitura
// ============================================

/**
 * Hook para listar produtos com filtros opcionais.
 * Os filtros são feitos via query no Supabase (.ilike, .eq).
 */
export function useProducts(params?: FetchProductsParams) {
  return useQuery<ProductWithCategory[]>({
    queryKey: [
      ...PRODUCTS_QUERY_KEY,
      params?.search ?? "",
      params?.categoryId ?? "",
    ],
    queryFn: () => fetchProducts(params),
    initialData: [],
    initialDataUpdatedAt: 0,
  });
}

/**
 * Hook para listar todas as categorias.
 */
export function useCategories() {
  return useQuery<CategoryRow[]>({
    queryKey: CATEGORIES_QUERY_KEY,
    queryFn: fetchCategories,
    initialData: [],
    initialDataUpdatedAt: 0,
  });
}

// ============================================
// Hooks de mutação (Create / Update / Delete)
// ============================================

/**
 * Upsert de categoria: busca existente ou cria nova.
 * Retorna o ID da categoria.
 */
async function upsertCategory(name: string): Promise<string> {
  // Tenta encontrar existente
  const { data: existing } = await supabase
    .from("categories")
    .select("id")
    .eq("name", name)
    .maybeSingle();

  if (existing) return existing.id;

  // Cria nova
  const { data: created, error } = await supabase
    .from("categories")
    .insert({ name, icon: null })
    .select("id")
    .single();

  if (error) throw error;
  return created.id;
}

/**
 * Hook para criar um produto.
 * Suporta criação de categoria on-the-fly via new_category_name.
 */
export function useCreateProduct() {
  const qc = useQueryClient();

  return useMutation<void, Error, ProductFormData>({
    mutationFn: async (formData) => {
      let categoryId = formData.category_id;

      // Se o usuário digitou uma nova categoria, faz upsert
      if (formData.new_category_name?.trim()) {
        categoryId = await upsertCategory(formData.new_category_name.trim());
      }

      const { error } = await supabase.from("products").insert({
        name: formData.name,
        category_id: categoryId,
        base_price_usd: formData.base_price_usd,
        image_url: formData.image_url,
        in_stock: formData.in_stock,
      });

      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: PRODUCTS_QUERY_KEY });
      qc.invalidateQueries({ queryKey: CATEGORIES_QUERY_KEY });
    },
  });
}

/**
 * Hook para atualizar um produto existente.
 */
export function useUpdateProduct() {
  const qc = useQueryClient();

  return useMutation<void, Error, { id: string; data: ProductFormData }>({
    mutationFn: async ({ id, data: formData }) => {
      let categoryId = formData.category_id;

      if (formData.new_category_name?.trim()) {
        categoryId = await upsertCategory(formData.new_category_name.trim());
      }

      const { error } = await supabase
        .from("products")
        .update({
          name: formData.name,
          category_id: categoryId,
          base_price_usd: formData.base_price_usd,
          image_url: formData.image_url,
          in_stock: formData.in_stock,
        })
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: PRODUCTS_QUERY_KEY });
      qc.invalidateQueries({ queryKey: CATEGORIES_QUERY_KEY });
    },
  });
}

/**
 * Hook para excluir um produto.
 */
export function useDeleteProduct() {
  const qc = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: async (productId) => {
      const { error } = await supabase
        .from("products")
        .delete()
        .eq("id", productId);

      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: PRODUCTS_QUERY_KEY });
    },
  });
}
