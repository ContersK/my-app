// ============================================
// Tipos TypeScript para o banco Supabase
// ============================================

/** Linha ÚNICA da tabela `global_settings` (constraint: id = 1) */
export interface GlobalSettingsRow {
  id: number;
  usd_rate: number;
  delivery_margin: number;
  profit_margin: number;
  last_updated: string;
}

/** Linha da tabela `categories` */
export interface CategoryRow {
  id: string;
  name: string;
  icon: string | null;
  created_at: string;
}

/** Linha da tabela `products` */
export interface ProductRow {
  id: string;
  name: string;
  category_id: string | null;
  base_price_usd: number;
  image_url: string | null;
  in_stock: boolean;
  created_at: string;
}

/** Produto com categoria populada (JOIN) */
export interface ProductWithCategory extends ProductRow {
  categories: Pick<CategoryRow, "name" | "icon"> | null;
}

/** Configurações globais já parseadas (espelha GlobalSettingsRow sem id/last_updated) */
export interface AppSettings {
  usd_rate: number;
  delivery_margin: number;
  profit_margin: number;
}

/** Resultado do cálculo de preço */
export interface PriceBreakdown {
  base_usd: number;
  cost_brl: number;
  with_delivery_brl: number;
  final_price_brl: number;
}

/** Dados do formulário de produto (criação/edição) */
export interface ProductFormData {
  name: string;
  category_id: string | null;
  /** Nome da nova categoria (se o usuário digitar uma nova) */
  new_category_name?: string;
  base_price_usd: number;
  image_url: string | null;
  in_stock: boolean;
}

/** Schema tipado para o Supabase */
export interface Database {
  public: {
    Tables: {
      global_settings: {
        Row: GlobalSettingsRow;
        Insert: Omit<GlobalSettingsRow, "last_updated">;
        Update: Partial<Omit<GlobalSettingsRow, "id">>;
      };
      categories: {
        Row: CategoryRow;
        Insert: Omit<CategoryRow, "id" | "created_at">;
        Update: Partial<Omit<CategoryRow, "id">>;
      };
      products: {
        Row: ProductRow;
        Insert: Omit<ProductRow, "id" | "created_at">;
        Update: Partial<Omit<ProductRow, "id">>;
      };
    };
  };
}
