import React from "react";
import { View, Text, ActivityIndicator, StyleSheet } from "react-native";
import FontAwesome from "@expo/vector-icons/FontAwesome";

// ============================================
// Estilos inline (fallback para quando NativeWind
// não renderiza CSS no Web corretamente)
// ============================================
const s = StyleSheet.create({
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
    paddingVertical: 80,
  },
  bannerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  textCenter: { textAlign: "center" },
});

// ============================================
// Componentes de estado: Loading, Error, Empty
// ============================================

export function LoadingState() {
  return (
    <View
      className="flex-1 items-center justify-center py-20"
      style={s.centered}
    >
      <ActivityIndicator size="large" color="#2563eb" />
      <Text
        className="mt-3 text-sm text-slate-500 dark:text-slate-400"
        style={{
          marginTop: 12,
          fontSize: 14,
          color: "#64748b",
          textAlign: "center",
        }}
      >
        Carregando produtos...
      </Text>
    </View>
  );
}

interface ErrorStateProps {
  message?: string;
}

export function ErrorState({ message }: ErrorStateProps) {
  return (
    <View
      className="flex-1 items-center justify-center px-8 py-20"
      style={s.centered}
    >
      <FontAwesome name="exclamation-triangle" size={40} color="#ef4444" />
      <Text
        className="mt-3 text-center text-base font-semibold text-slate-700 dark:text-slate-200"
        style={{
          marginTop: 12,
          fontSize: 16,
          fontWeight: "600",
          color: "#334155",
          textAlign: "center",
        }}
      >
        Erro ao carregar dados
      </Text>
      {message ? (
        <Text
          className="mt-1 text-center text-sm text-slate-500 dark:text-slate-400"
          style={{
            marginTop: 4,
            fontSize: 13,
            color: "#64748b",
            textAlign: "center",
          }}
        >
          {message}
        </Text>
      ) : null}
    </View>
  );
}

export function EmptyState() {
  return (
    <View
      className="flex-1 items-center justify-center px-8 py-20"
      style={s.centered}
    >
      <FontAwesome name="inbox" size={40} color="#94a3b8" />
      <Text
        className="mt-3 text-center text-base font-semibold text-slate-700 dark:text-slate-200"
        style={{
          marginTop: 12,
          fontSize: 16,
          fontWeight: "600",
          color: "#334155",
          textAlign: "center",
        }}
      >
        Nenhum produto encontrado
      </Text>
      <Text
        className="mt-1 text-center text-sm text-slate-500 dark:text-slate-400"
        style={{
          marginTop: 4,
          fontSize: 13,
          color: "#64748b",
          textAlign: "center",
        }}
      >
        Adicione produtos no painel do Supabase.
      </Text>
    </View>
  );
}

interface OfflineBannerProps {
  visible: boolean;
}

export function OfflineBanner({ visible }: OfflineBannerProps) {
  if (!visible) return null;

  return (
    <View
      className="flex-row items-center justify-center bg-amber-500 px-4 py-2 dark:bg-amber-600"
      style={[s.bannerRow, { backgroundColor: "#f59e0b" }]}
    >
      <FontAwesome name="wifi" size={12} color="#fff" />
      <Text
        className="ml-2 text-xs font-medium text-white"
        style={{
          marginLeft: 8,
          fontSize: 12,
          fontWeight: "500",
          color: "#fff",
        }}
      >
        Modo offline — exibindo dados do cache
      </Text>
    </View>
  );
}

/** Banner de erro de conexão (não-bloqueante) */
export function ConnectionBanner({ message }: { message?: string }) {
  return (
    <View
      className="mx-4 mb-3 flex-row items-center rounded-xl bg-red-50 p-3 dark:bg-red-900/30"
      style={{
        marginHorizontal: 16,
        marginBottom: 12,
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#fef2f2",
        borderRadius: 12,
        padding: 12,
      }}
    >
      <FontAwesome name="exclamation-circle" size={16} color="#ef4444" />
      <View style={{ marginLeft: 10, flex: 1 }}>
        <Text
          className="text-xs font-semibold text-red-700 dark:text-red-300"
          style={{ fontSize: 12, fontWeight: "600", color: "#b91c1c" }}
        >
          Sem conexão com o Supabase
        </Text>
        <Text
          className="text-[10px] text-red-500 dark:text-red-400"
          style={{ fontSize: 11, color: "#ef4444", marginTop: 2 }}
          numberOfLines={2}
        >
          {message ??
            "Verifique suas credenciais no .env e se o SQL foi executado."}
        </Text>
      </View>
    </View>
  );
}
