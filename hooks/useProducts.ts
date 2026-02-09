import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import type { ProductWithCategory } from "@/types/database";

// ============================================
// Hook: useProducts
// Busca produtos do Supabase com categoria
// ============================================

const PRODUCTS_QUERY_KEY = ["products"] as const;

/**
 * Busca todos os produtos com sua categoria.
 * Usa o join implícito do Supabase (foreign key).
 */
async function fetchProducts(): Promise<ProductWithCategory[]> {
  const { data, error } = await supabase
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

  if (error) throw error;

  return (data ?? []) as ProductWithCategory[];
}

/**
 * Hook para listar todos os produtos.
 * Funciona offline graças ao TanStack Query + AsyncStorage.
 */
export function useProducts() {
  return useQuery<ProductWithCategory[]>({
    queryKey: PRODUCTS_QUERY_KEY,
    queryFn: fetchProducts,
    initialData: [],
    initialDataUpdatedAt: 0,
  });
}
