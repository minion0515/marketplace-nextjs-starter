import "server-only";

import { withTransaction } from "@/lib/db";
import { getCart } from "@/lib/cart";
import { getCheckoutSettings, priceCart } from "@/lib/settings";
import { toNumber } from "@/lib/money";

export type ShippingInput = {
  fullName: string;
  line1: string;
  line2?: string;
  city: string;
  region?: string;
  postalCode: string;
  country?: string;
  phone?: string;
};

function createOrderNumber() {
  return `ML-${Date.now().toString().slice(-8)}`;
}

export async function placeOrderForUser(userId: string, shipping: ShippingInput) {
  const cart = await getCart(userId);
  if (cart.items.length === 0) {
    throw new Error("EMPTY_CART");
  }
  if (cart.items.some((item) => item.quantity > item.stock)) {
    throw new Error("STOCK");
  }

  const fullName = shipping.fullName.trim();
  const line1 = shipping.line1.trim();
  const line2 = shipping.line2?.trim() ?? "";
  const city = shipping.city.trim();
  const region = shipping.region?.trim() ?? "";
  const postalCode = shipping.postalCode.trim();
  const country = shipping.country?.trim() || "US";
  const phone = shipping.phone?.trim() ?? "";

  if (!fullName || !line1 || !city || !postalCode) {
    throw new Error("ADDRESS");
  }

  const settings = await getCheckoutSettings();
  const totals = priceCart(cart.subtotal, settings);

  const orderId = await withTransaction(async (tx) => {
    const items = await tx.query<{
      product_id: string;
      seller_id: string;
      name: string;
      sku: string;
      base_price: string;
      quantity: number;
      stock: number;
    }>(
      `SELECT ci.product_id, p.seller_id, p.name, p.sku, p.base_price, ci.quantity,
              COALESCE(i.quantity_on_hand - i.quantity_reserved, 0)::int AS stock
       FROM cart_items ci
       JOIN products p ON p.id = ci.product_id
       LEFT JOIN inventory i ON i.product_id = p.id
       WHERE ci.cart_id = $1`,
      [cart.cartId],
    );

    if (items.rows.some((item) => item.quantity > item.stock || item.stock < 1)) {
      throw new Error("STOCK");
    }

    const orderNumber = createOrderNumber();
    const order = await tx.query<{ id: string }>(
      `INSERT INTO orders (
         customer_id, order_number, status, payment_status, currency,
         subtotal, shipping_total, tax_total, grand_total,
         shipping_full_name, shipping_line1, shipping_line2, shipping_city,
         shipping_region, shipping_postal_code, shipping_country, shipping_phone
       ) VALUES ($1,$2,'confirmed','paid',$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)
       RETURNING id`,
      [
        userId,
        orderNumber,
        settings.currency,
        totals.subtotal,
        totals.shipping,
        totals.tax,
        totals.grandTotal,
        fullName,
        line1,
        line2 || null,
        city,
        region || null,
        postalCode,
        country,
        phone || null,
      ],
    );
    const createdOrderId = order.rows[0].id;
    const sellerIds = [...new Set(items.rows.map((item) => item.seller_id))];
    const sellerOrderIds = new Map<string, string>();
    for (const sellerId of sellerIds) {
      const sellerItems = items.rows.filter((item) => item.seller_id === sellerId);
      const sellerSubtotal = sellerItems.reduce(
        (sum, item) => sum + toNumber(item.base_price) * item.quantity,
        0,
      );
      const sellerOrder = await tx.query<{ id: string }>(
        `INSERT INTO seller_orders (order_id, seller_id, status, subtotal, grand_total)
         VALUES ($1,$2,'confirmed',$3,$3) RETURNING id`,
        [createdOrderId, sellerId, sellerSubtotal],
      );
      sellerOrderIds.set(sellerId, sellerOrder.rows[0].id);
    }

    for (const item of items.rows) {
      const lineTotal = Math.round(toNumber(item.base_price) * item.quantity * 100) / 100;
      await tx.query(
        `INSERT INTO order_items (
           order_id, seller_order_id, seller_id, product_id, product_name, sku,
           unit_price, quantity, line_total
         ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
        [
          createdOrderId,
          sellerOrderIds.get(item.seller_id),
          item.seller_id,
          item.product_id,
          item.name,
          item.sku,
          item.base_price,
          item.quantity,
          lineTotal,
        ],
      );
      await tx.query(
        `UPDATE inventory
         SET quantity_on_hand = quantity_on_hand - $1,
             updated_at = timezone('utc', now())
         WHERE product_id = $2`,
        [item.quantity, item.product_id],
      );
    }

    await tx.query(
      `INSERT INTO payments (order_id, provider, provider_reference, amount, currency, status)
       VALUES ($1,'demo',$2,$3,$4,'paid')`,
      [createdOrderId, `demo_${orderNumber}`, totals.grandTotal, settings.currency],
    );
    await tx.query(
      `INSERT INTO order_status_history (order_id, from_status, to_status, changed_by)
       VALUES ($1,'pending','confirmed',$2)`,
      [createdOrderId, userId],
    );
    await tx.query("DELETE FROM cart_items WHERE cart_id = $1", [cart.cartId]);
    await tx.query(
      `INSERT INTO shipping_addresses (
         user_id, full_name, line1, line2, city, region, postal_code, country, phone, is_default
       )
       SELECT $1,$2,$3,$4,$5,$6,$7,$8,$9, true
       WHERE NOT EXISTS (SELECT 1 FROM shipping_addresses WHERE user_id = $1)`,
      [userId, fullName, line1, line2 || null, city, region || null, postalCode, country, phone || null],
    );

    return createdOrderId;
  });

  return { orderId, totals };
}
