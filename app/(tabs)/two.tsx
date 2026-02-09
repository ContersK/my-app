import React from "react";
import { View, Text, ScrollView } from "react-native";
import FontAwesome from "@expo/vector-icons/FontAwesome";

import { useSettings } from "@/hooks/useSettings";
import { LoadingState, ErrorState } from "@/components/StateViews";

// ============================================
// Tela de Configurações (Tab 2)
// ============================================

interface InfoRowProps {
  icon: React.ComponentProps<typeof FontAwesome>["name"];
  label: string;
  value: string;
  color?: string;
}

function InfoRow({ icon, label, value, color = "#2563eb" }: InfoRowProps) {
  return (
    <View className="flex-row items-center justify-between border-b border-slate-100 py-4 dark:border-slate-700">
      <View className="flex-row items-center">
        <View
          className="mr-3 h-8 w-8 items-center justify-center rounded-full"
          style={{ backgroundColor: `${color}20` }}
        >
          <FontAwesome name={icon} size={14} color={color} />
        </View>
        <Text className="text-sm font-medium text-slate-700 dark:text-slate-200">
          {label}
        </Text>
      </View>
      <Text className="text-base font-bold text-slate-900 dark:text-white">
        {value}
      </Text>
    </View>
  );
}

export default function SettingsScreen() {
  const { data: settings, isLoading, error } = useSettings();

  if (isLoading) return <LoadingState />;
  if (error) return <ErrorState message={(error as Error).message} />;

  return (
    <ScrollView className="flex-1 bg-slate-50 dark:bg-slate-900">
      <View className="p-4">
        {/* Card Principal */}
        <View className="rounded-2xl bg-white p-4 shadow-sm dark:bg-slate-800">
          <Text className="mb-1 text-lg font-bold text-slate-900 dark:text-white">
            Configurações Ativas
          </Text>
          <Text className="mb-4 text-xs text-slate-500 dark:text-slate-400">
            Valores lidos do Supabase (ou cache offline).
          </Text>

          <InfoRow
            icon="dollar"
            label="Cotação USD → BRL"
            value={`R$ ${settings?.usd_rate.toFixed(2) ?? "—"}`}
            color="#2563eb"
          />

          <InfoRow
            icon="truck"
            label="Margem de Entrega"
            value={`${((settings?.delivery_margin ?? 0) * 100).toFixed(0)}%`}
            color="#f59e0b"
          />

          <InfoRow
            icon="line-chart"
            label="Margem de Lucro"
            value={`${((settings?.profit_margin ?? 0) * 100).toFixed(0)}%`}
            color="#10b981"
          />
        </View>

        {/* Exemplo de cálculo */}
        <View className="mt-4 rounded-2xl bg-white p-4 shadow-sm dark:bg-slate-800">
          <Text className="mb-3 text-sm font-bold text-slate-900 dark:text-white">
            Exemplo de Cálculo
          </Text>
          <Text className="mb-1 text-xs text-slate-500 dark:text-slate-400">
            Produto: $ 100.00 USD
          </Text>

          {settings ? (
            <View className="rounded-lg bg-slate-50 p-3 dark:bg-slate-700">
              <Text className="text-xs text-slate-600 dark:text-slate-300">
                Custo: $100 × {settings.usd_rate.toFixed(2)} ={" "}
                <Text className="font-bold">
                  R$ {(100 * settings.usd_rate).toFixed(2)}
                </Text>
              </Text>
              <Text className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                + Entrega ({(settings.delivery_margin * 100).toFixed(0)}%):{" "}
                <Text className="font-bold">
                  R${" "}
                  {(
                    100 *
                    settings.usd_rate *
                    (1 + settings.delivery_margin)
                  ).toFixed(2)}
                </Text>
              </Text>
              <Text className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                + Lucro ({(settings.profit_margin * 100).toFixed(0)}%):{" "}
                <Text className="font-bold text-green-600 dark:text-green-400">
                  R${" "}
                  {(
                    100 *
                    settings.usd_rate *
                    (1 + settings.delivery_margin) *
                    (1 + settings.profit_margin)
                  ).toFixed(2)}
                </Text>
              </Text>
            </View>
          ) : null}
        </View>

        {/* Info */}
        <View className="mt-4 flex-row items-start rounded-2xl bg-blue-50 p-4 dark:bg-blue-900/30">
          <FontAwesome
            name="info-circle"
            size={16}
            color="#2563eb"
            style={{ marginTop: 2 }}
          />
          <Text className="ml-3 flex-1 text-xs text-blue-700 dark:text-blue-300">
            Para alterar as margens de entrega e lucro, edite diretamente na
            tabela <Text className="font-bold">global_settings</Text> no painel
            do Supabase. A cotação do dólar pode ser editada rapidamente na tela
            principal (aba Catálogo).
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}
