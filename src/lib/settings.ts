import "server-only";

import { query } from "@/lib/db";
import { toNumber } from "@/lib/money";

export type CheckoutSettings = {
  currency: string;
  shippingFlat: number;
  taxRate: number;
  freeShippingMinimum: number;
};

export async function getCheckoutSettings(): Promise<CheckoutSettings> {
  const result = await query<{ key: string; value: unknown }>(
    "SELECT key, value FROM site_settings",
  );
  const map = Object.fromEntries(result.rows.map((row) => [row.key, row.value]));
  return {
    currency: typeof map.currency === "string" ? map.currency : "USD",
    shippingFlat: toNumber((map.shipping_flat as string | number) ?? 8),
    taxRate: toNumber((map.tax_rate as string | number) ?? 0.08),
    freeShippingMinimum: toNumber((map.free_shipping_minimum as string | number) ?? 75),
  };
}

export function priceCart(subtotal: number, settings: CheckoutSettings) {
  const shipping =
    subtotal >= settings.freeShippingMinimum || subtotal === 0
      ? 0
      : settings.shippingFlat;
  const tax = Math.round(subtotal * settings.taxRate * 100) / 100;
  const grandTotal = Math.round((subtotal + shipping + tax) * 100) / 100;
  return { subtotal, shipping, tax, grandTotal };
}
