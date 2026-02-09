import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import type {
  AppSettings,
  GlobalSettingsRow,
  Database,
} from "@/types/database";

// ============================================
// Hook: useSettings
// Busca a LINHA ÚNICA de global_settings
// ============================================

/** Chave única para o cache do TanStack Query */
const SETTINGS_QUERY_KEY = ["global_settings"] as const;

/** Valores padrão caso o banco esteja vazio ou offline sem cache */
const DEFAULT_SETTINGS: AppSettings = {
  usd_rate: 5.42,
  delivery_margin: 0.2,
  profit_margin: 0.2,
};

/**
 * Busca a linha única de global_settings e retorna como AppSettings.
 * Sem "ginástica" de key-value — o Supabase retorna o objeto pronto.
 */
async function fetchSettings(): Promise<AppSettings> {
  const { data, error } = await supabase
    .from("global_settings")
    .select("usd_rate, delivery_margin, profit_margin")
    .eq("id", 1)
    .single();

  if (error) throw error;

  if (!data) return DEFAULT_SETTINGS;

  const row = data as Pick<
    GlobalSettingsRow,
    "usd_rate" | "delivery_margin" | "profit_margin"
  >;

  return {
    usd_rate: Number(row.usd_rate),
    delivery_margin: Number(row.delivery_margin),
    profit_margin: Number(row.profit_margin),
  };
}

/**
 * Hook para ler as configurações globais.
 * Retorna `AppSettings` com fallback para valores padrão.
 */
export function useSettings() {
  return useQuery<AppSettings>({
    queryKey: SETTINGS_QUERY_KEY,
    queryFn: fetchSettings,
    initialData: DEFAULT_SETTINGS,
    initialDataUpdatedAt: 0, // Força refetch imediato mas mantém defaults se falhar
  });
}

/**
 * Hook para atualizar a cotação do dólar (usd_rate) no Supabase.
 * Faz optimistic update no cache local.
 */
export function useUpdateUsdRate() {
  const qc = useQueryClient();

  return useMutation<void, Error, number>({
    mutationFn: async (newRate: number) => {
      const payload: Database["public"]["Tables"]["global_settings"]["Update"] =
        {
          usd_rate: newRate,
          last_updated: new Date().toISOString(),
        };

      const { error } = await supabase
        .from("global_settings")
        .update(payload as never)
        .eq("id", 1);

      if (error) throw error;
    },
    onMutate: async (newRate) => {
      // Cancelar qualquer refetch em andamento
      await qc.cancelQueries({ queryKey: SETTINGS_QUERY_KEY });

      // Snapshot do valor atual
      const previous = qc.getQueryData<AppSettings>(SETTINGS_QUERY_KEY);

      // Optimistic update
      qc.setQueryData<AppSettings>(SETTINGS_QUERY_KEY, (old) =>
        old
          ? { ...old, usd_rate: newRate }
          : { ...DEFAULT_SETTINGS, usd_rate: newRate },
      );

      return { previous };
    },
    onError: (_err, _newRate, context) => {
      // Rollback se der erro
      const ctx = context as { previous?: AppSettings } | undefined;
      if (ctx?.previous) {
        qc.setQueryData(SETTINGS_QUERY_KEY, ctx.previous);
      }
    },
    onSettled: () => {
      // Revalida
      qc.invalidateQueries({ queryKey: SETTINGS_QUERY_KEY });
    },
  });
}
