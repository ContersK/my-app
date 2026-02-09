import { QueryClient } from "@tanstack/react-query";
import { createAsyncStoragePersister } from "@tanstack/query-async-storage-persister";
import AsyncStorage from "@react-native-async-storage/async-storage";

// ============================================
// Query Client — configurado para Offline First
// ============================================

/** Tempo que o cache fica válido: 24 horas */
const CACHE_TIME_MS = 1000 * 60 * 60 * 24;

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      /** Dados ficam "fresh" por 5 min — evita re-fetch excessivo */
      staleTime: 1000 * 60 * 5,
      /** Mantém o cache por 24h */
      gcTime: CACHE_TIME_MS,
      /** Se offline, usa o cache sem erro */
      networkMode: "offlineFirst",
      /** Retry moderado */
      retry: 2,
      retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 10000),
    },
  },
});

/** Persister que salva o cache no AsyncStorage */
export const asyncStoragePersister = createAsyncStoragePersister({
  storage: AsyncStorage,
  key: "HARDWARE_CATALOG_CACHE",
  /** Serializa/deserializa com throttle de 1s para performance */
  throttleTime: 1000,
});

/**
 * Tempo máximo que o cache persistido é considerado válido.
 * Após esse período, os dados são descartados e re-fetched.
 */
export const PERSIST_MAX_AGE = CACHE_TIME_MS;
