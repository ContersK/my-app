import type { AppSettings, PriceBreakdown } from "@/types/database";

// ============================================
// Funções de cálculo de preço dinâmico
// ============================================

/**
 * Calcula o breakdown completo do preço de um produto.
 *
 * Fórmula:
 *   Custo BRL       = base_price_usd × usd_rate
 *   Com Entrega BRL = Custo × (1 + delivery_margin)
 *   Preço Final BRL = Com Entrega × (1 + profit_margin)
 */
export function calculatePrice(
  basePriceUsd: number,
  settings: AppSettings,
): PriceBreakdown {
  const costBrl = basePriceUsd * settings.usd_rate;
  const withDeliveryBrl = costBrl * (1 + settings.delivery_margin);
  const finalPriceBrl = withDeliveryBrl * (1 + settings.profit_margin);

  return {
    base_usd: basePriceUsd,
    cost_brl: round2(costBrl),
    with_delivery_brl: round2(withDeliveryBrl),
    final_price_brl: round2(finalPriceBrl),
  };
}

/**
 * Formata um número como moeda BRL (ex: R$ 1.234,56).
 */
export function formatBRL(value: number): string {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

/**
 * Formata um número como moeda USD (ex: $ 199.99).
 */
export function formatUSD(value: number): string {
  return value.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
  });
}

/** Arredonda para 2 casas decimais */
function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
