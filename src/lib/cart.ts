import "server-only";

import { query } from "@/lib/db";
import { toNumber } from "@/lib/money";
import { getCheckoutSettings, priceCart } from "@/lib/settings";

export type CartItem = {
  id: string;
  productId: string;
  name: string;
  slug: string;
  imageUrl: string | null;
  unitPrice: number;
  quantity: number;
  stock: number;
  lineTotal: number;
};

export async function ensureCart(userId: string) {
  const existing = await query<{ id: string }>(
    "SELECT id FROM carts WHERE user_id = $1",
    [userId],
  );
  if (existing.rows[0]) return existing.rows[0].id;
  const created = await query<{ id: string }>(
    "INSERT INTO carts (user_id) VALUES ($1) RETURNING id",
    [userId],
  );
  return created.rows[0].id;
}

export async function getCartCount(userId: string | null) {
  if (!userId) return 0;
  const result = await query<{ count: number }>(
    `SELECT COALESCE(SUM(ci.quantity), 0)::int AS count
     FROM carts c
     JOIN cart_items ci ON ci.cart_id = c.id
     WHERE c.user_id = $1`,
    [userId],
  );
  return result.rows[0]?.count ?? 0;
}

export async function getCart(userId: string) {
  const cartId = await ensureCart(userId);
  const items = await query<{
    id: string;
    product_id: string;
    name: string;
    slug: string;
    image_url: string | null;
    base_price: string;
    quantity: number;
    stock: number;
  }>(
    `SELECT ci.id, ci.product_id, p.name, p.slug, p.image_url, p.base_price, ci.quantity,
            COALESCE(i.quantity_on_hand - i.quantity_reserved, 0)::int AS stock
     FROM cart_items ci
     JOIN products p ON p.id = ci.product_id
     LEFT JOIN inventory i ON i.product_id = p.id
     WHERE ci.cart_id = $1
     ORDER BY p.name`,
    [cartId],
  );

  const mapped: CartItem[] = items.rows.map((row) => {
    const unitPrice = toNumber(row.base_price);
    return {
      id: row.id,
      productId: row.product_id,
      name: row.name,
      slug: row.slug,
      imageUrl: row.image_url,
      unitPrice,
      quantity: row.quantity,
      stock: Number(row.stock ?? 0),
      lineTotal: Math.round(unitPrice * row.quantity * 100) / 100,
    };
  });

  const subtotal = mapped.reduce((sum, item) => sum + item.lineTotal, 0);
  const settings = await getCheckoutSettings();
  const totals = priceCart(subtotal, settings);
  return { cartId, items: mapped, settings, ...totals };
}

export async function getDefaultAddress(userId: string) {
  const result = await query<{
    id: string;
    full_name: string;
    line1: string;
    line2: string | null;
    city: string;
    region: string | null;
    postal_code: string;
    country: string;
    phone: string | null;
  }>(
    `SELECT id, full_name, line1, line2, city, region, postal_code, country, phone
     FROM shipping_addresses
     WHERE user_id = $1
     ORDER BY is_default DESC, created_at DESC
     LIMIT 1`,
    [userId],
  );
  return result.rows[0] ?? null;
}
