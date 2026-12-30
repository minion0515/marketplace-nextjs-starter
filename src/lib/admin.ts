import "server-only";

import { query } from "@/lib/db";
import { isStaff } from "@/lib/auth/roles";
import type { SessionUser } from "@/lib/auth/session";
import { toNumber } from "@/lib/money";

function sellerScope(user: SessionUser) {
  return isStaff(user.roles) ? null : user.sellerId;
}

export async function getDashboardMetrics(user: SessionUser) {
  const sellerId = sellerScope(user);
  const params = sellerId ? [sellerId] : [];
  const sellerFilter = sellerId ? "AND oi.seller_id = $1" : "";
  const orderFilter = sellerId
    ? "WHERE EXISTS (SELECT 1 FROM order_items oi WHERE oi.order_id = o.id AND oi.seller_id = $1)"
    : "";

  const revenue = await query<{ total: string }>(
    `SELECT COALESCE(SUM(oi.line_total), 0) AS total
     FROM order_items oi
     JOIN orders o ON o.id = oi.order_id
     WHERE o.payment_status = 'paid' ${sellerFilter}`,
    params,
  );
  const today = await query<{ count: number }>(
    `SELECT COUNT(*)::int AS count
     FROM orders o
     ${orderFilter ? `${orderFilter} AND` : "WHERE"} o.created_at::date = timezone('utc', now())::date`,
    params,
  );
  const pending = await query<{ count: number }>(
    `SELECT COUNT(*)::int AS count
     FROM orders o
     ${orderFilter ? `${orderFilter} AND` : "WHERE"} o.status IN ('pending','confirmed','processing')`,
    params,
  );
  const lowStock = await query<{ count: number }>(
    `SELECT COUNT(*)::int AS count
     FROM inventory i
     JOIN products p ON p.id = i.product_id
     WHERE i.quantity_on_hand <= i.low_stock_threshold
     ${sellerId ? "AND p.seller_id = $1" : ""}`,
    params,
  );

  return {
    revenue: toNumber(revenue.rows[0]?.total),
    ordersToday: today.rows[0]?.count ?? 0,
    pendingOrders: pending.rows[0]?.count ?? 0,
    lowStock: lowStock.rows[0]?.count ?? 0,
  };
}

export async function listAdminProducts(user: SessionUser) {
  const sellerId = sellerScope(user);
  const result = await query<{
    id: string;
    name: string;
    slug: string;
    sku: string;
    status: string;
    base_price: string;
    stock: number;
    seller_name: string | null;
    category_name: string | null;
  }>(
    `SELECT p.id, p.name, p.slug, p.sku, p.status, p.base_price,
            COALESCE(i.quantity_on_hand, 0)::int AS stock,
            sp.store_name AS seller_name, c.name AS category_name
     FROM products p
     LEFT JOIN inventory i ON i.product_id = p.id
     LEFT JOIN seller_profiles sp ON sp.seller_id = p.seller_id
     LEFT JOIN categories c ON c.id = p.category_id
     ${sellerId ? "WHERE p.seller_id = $1" : ""}
     ORDER BY p.updated_at DESC`,
    sellerId ? [sellerId] : [],
  );
  return result.rows;
}

export async function getAdminProduct(user: SessionUser, id: string) {
  const sellerId = sellerScope(user);
  const result = await query<{
    id: string;
    name: string;
    slug: string;
    sku: string;
    description: string | null;
    status: string;
    base_price: string;
    compare_at_price: string | null;
    image_url: string | null;
    featured: boolean;
    category_id: string | null;
    seller_id: string;
    stock: number;
  }>(
    `SELECT p.id, p.name, p.slug, p.sku, p.description, p.status, p.base_price,
            p.compare_at_price, p.image_url, p.featured, p.category_id, p.seller_id,
            COALESCE(i.quantity_on_hand, 0)::int AS stock
     FROM products p
     LEFT JOIN inventory i ON i.product_id = p.id
     WHERE p.id = $1 ${sellerId ? "AND p.seller_id = $2" : ""}`,
    sellerId ? [id, sellerId] : [id],
  );
  return result.rows[0] ?? null;
}

export async function listAdminOrders(user: SessionUser) {
  const sellerId = sellerScope(user);
  if (sellerId) {
    const result = await query<{
      id: string;
      order_number: string;
      status: string;
      payment_status: string;
      grand_total: string;
      created_at: string;
      customer_name: string | null;
    }>(
      `SELECT o.id, o.order_number, so.status, o.payment_status, so.grand_total, o.created_at,
              o.shipping_full_name AS customer_name
       FROM seller_orders so
       JOIN orders o ON o.id = so.order_id
       WHERE so.seller_id = $1
       ORDER BY o.created_at DESC`,
      [sellerId],
    );
    return result.rows;
  }

  const result = await query<{
    id: string;
    order_number: string;
    status: string;
    payment_status: string;
    grand_total: string;
    created_at: string;
    customer_name: string | null;
  }>(
    `SELECT o.id, o.order_number, o.status, o.payment_status, o.grand_total, o.created_at,
            o.shipping_full_name AS customer_name
     FROM orders o
     ORDER BY o.created_at DESC`,
  );
  return result.rows;
}

export async function getAdminOrder(user: SessionUser, id: string) {
  const sellerId = sellerScope(user);
  const order = await query<{
    id: string;
    order_number: string;
    status: string;
    payment_status: string;
    subtotal: string;
    shipping_total: string;
    tax_total: string;
    grand_total: string;
    created_at: string;
    shipping_full_name: string | null;
    shipping_line1: string | null;
    shipping_city: string | null;
    shipping_region: string | null;
    shipping_postal_code: string | null;
    shipping_country: string | null;
    customer_email: string | null;
  }>(
    `SELECT o.id, o.order_number, o.status, o.payment_status, o.subtotal, o.shipping_total,
            o.tax_total, o.grand_total, o.created_at, o.shipping_full_name, o.shipping_line1,
            o.shipping_city, o.shipping_region, o.shipping_postal_code, o.shipping_country,
            u.email AS customer_email
     FROM orders o
     JOIN users u ON u.id = o.customer_id
     WHERE o.id = $1
     ${
       sellerId
         ? "AND EXISTS (SELECT 1 FROM order_items oi WHERE oi.order_id = o.id AND oi.seller_id = $2)"
         : ""
     }`,
    sellerId ? [id, sellerId] : [id],
  );
  if (!order.rows[0]) return null;

  const items = await query<{
    id: string;
    product_name: string;
    sku: string;
    quantity: number;
    unit_price: string;
    line_total: string;
    seller_name: string | null;
  }>(
    `SELECT oi.id, oi.product_name, oi.sku, oi.quantity, oi.unit_price, oi.line_total,
            sp.store_name AS seller_name
     FROM order_items oi
     LEFT JOIN seller_profiles sp ON sp.seller_id = oi.seller_id
     WHERE oi.order_id = $1 ${sellerId ? "AND oi.seller_id = $2" : ""}
     ORDER BY oi.product_name`,
    sellerId ? [id, sellerId] : [id],
  );

  return { order: order.rows[0], items: items.rows };
}

export async function listInventory(user: SessionUser) {
  const sellerId = sellerScope(user);
  const result = await query<{
    product_id: string;
    name: string;
    sku: string;
    quantity_on_hand: number;
    low_stock_threshold: number;
    seller_name: string | null;
  }>(
    `SELECT p.id AS product_id, p.name, p.sku, i.quantity_on_hand, i.low_stock_threshold,
            sp.store_name AS seller_name
     FROM inventory i
     JOIN products p ON p.id = i.product_id
     LEFT JOIN seller_profiles sp ON sp.seller_id = p.seller_id
     ${sellerId ? "WHERE p.seller_id = $1" : ""}
     ORDER BY i.quantity_on_hand ASC, p.name`,
    sellerId ? [sellerId] : [],
  );
  return result.rows;
}

export async function listUsers() {
  const result = await query<{
    id: string;
    email: string;
    full_name: string | null;
    account_status: string;
    roles: string;
    created_at: string;
  }>(
    `SELECT u.id, u.email, u.full_name, u.account_status, u.created_at,
            COALESCE(string_agg(r.name, ', ' ORDER BY r.name), '') AS roles
     FROM users u
     LEFT JOIN user_roles ur ON ur.user_id = u.id
     LEFT JOIN roles r ON r.id = ur.role_id
     GROUP BY u.id
     ORDER BY u.created_at DESC`,
  );
  return result.rows;
}

export async function listSellers() {
  const result = await query<{
    id: string;
    status: string;
    store_name: string | null;
    slug: string | null;
    email: string;
    product_count: number;
  }>(
    `SELECT s.id, s.status, sp.store_name, sp.slug, u.email,
            COUNT(p.id)::int AS product_count
     FROM sellers s
     JOIN users u ON u.id = s.user_id
     LEFT JOIN seller_profiles sp ON sp.seller_id = s.id
     LEFT JOIN products p ON p.seller_id = s.id
     GROUP BY s.id, sp.store_name, sp.slug, u.email
     ORDER BY sp.store_name`,
  );
  return result.rows;
}

export async function listPayments() {
  const result = await query<{
    id: string;
    order_number: string;
    provider: string;
    provider_reference: string | null;
    amount: string;
    status: string;
    created_at: string;
  }>(
    `SELECT p.id, o.order_number, p.provider, p.provider_reference, p.amount, p.status, p.created_at
     FROM payments p
     JOIN orders o ON o.id = p.order_id
     ORDER BY p.created_at DESC`,
  );
  return result.rows;
}

export async function getAnalytics(user: SessionUser, grain: "day" | "month") {
  const sellerId = sellerScope(user);
  const trunc = grain === "month" ? "month" : "day";
  const label = grain === "month" ? "YYYY-MM" : "YYYY-MM-DD";
  const window = grain === "month" ? "12 months" : "30 days";
  const result = await query<{
    bucket: string;
    orders: number;
    revenue: string;
  }>(
    `SELECT to_char(date_trunc('${trunc}', o.created_at), '${label}') AS bucket,
            COUNT(DISTINCT o.id)::int AS orders,
            COALESCE(SUM(oi.line_total), 0) AS revenue
     FROM orders o
     JOIN order_items oi ON oi.order_id = o.id
     WHERE o.created_at >= timezone('utc', now()) - interval '${window}'
     ${sellerId ? "AND oi.seller_id = $1" : ""}
     GROUP BY 1
     ORDER BY 1`,
    sellerId ? [sellerId] : [],
  );
  return result.rows.map((row) => ({
    bucket: row.bucket,
    orders: row.orders,
    revenue: toNumber(row.revenue),
  }));
}

export async function listRecentOrders(user: SessionUser) {
  const orders = await listAdminOrders(user);
  return orders.slice(0, 8);
}

export async function listCategoriesForAdmin() {
  const result = await query<{ id: string; name: string }>(
    "SELECT id, name FROM categories WHERE is_active = true ORDER BY name",
  );
  return result.rows;
}

export async function listSellersForAdmin() {
  const result = await query<{ id: string; store_name: string | null }>(
    `SELECT s.id, sp.store_name
     FROM sellers s
     LEFT JOIN seller_profiles sp ON sp.seller_id = s.id
     WHERE s.status = 'approved'
     ORDER BY sp.store_name`,
  );
  return result.rows;
}

export async function listCustomerOrders(userId: string) {
  const result = await query<{
    id: string;
    order_number: string;
    status: string;
    payment_status: string;
    grand_total: string;
    created_at: string;
  }>(
    `SELECT id, order_number, status, payment_status, grand_total, created_at
     FROM orders
     WHERE customer_id = $1
     ORDER BY created_at DESC`,
    [userId],
  );
  return result.rows;
}

export async function getCustomerOrder(userId: string, orderId: string) {
  const order = await query<{
    id: string;
    order_number: string;
    status: string;
    payment_status: string;
    subtotal: string;
    shipping_total: string;
    tax_total: string;
    grand_total: string;
    created_at: string;
    shipping_full_name: string | null;
    shipping_line1: string | null;
    shipping_line2: string | null;
    shipping_city: string | null;
    shipping_region: string | null;
    shipping_postal_code: string | null;
    shipping_country: string | null;
  }>(
    `SELECT id, order_number, status, payment_status, subtotal, shipping_total, tax_total,
            grand_total, created_at, shipping_full_name, shipping_line1, shipping_line2,
            shipping_city, shipping_region, shipping_postal_code, shipping_country
     FROM orders
     WHERE id = $1 AND customer_id = $2`,
    [orderId, userId],
  );
  if (!order.rows[0]) return null;
  const items = await query<{
    id: string;
    product_name: string;
    quantity: number;
    unit_price: string;
    line_total: string;
    seller_name: string | null;
  }>(
    `SELECT oi.id, oi.product_name, oi.quantity, oi.unit_price, oi.line_total,
            sp.store_name AS seller_name
     FROM order_items oi
     LEFT JOIN seller_profiles sp ON sp.seller_id = oi.seller_id
     WHERE oi.order_id = $1
     ORDER BY oi.product_name`,
    [orderId],
  );
  return { order: order.rows[0], items: items.rows };
}
