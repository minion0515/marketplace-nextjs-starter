import { apiError, json, options } from "@/lib/api";
import { getSessionUser } from "@/lib/auth/session";
import { ensureCart, getCart } from "@/lib/cart";
import { query } from "@/lib/db";

export async function OPTIONS(request: Request) {
  return options(request);
}

export async function GET(request: Request) {
  const user = await getSessionUser();
  if (!user) return apiError(request, "Sign in required.", 401);
  const cart = await getCart(user.id);
  return json(request, { cart });
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return apiError(request, "Sign in required.", 401);
  const body = (await request.json().catch(() => null)) as
    | { productId?: string; quantity?: number }
    | null;
  const productId = body?.productId ?? "";
  const quantity = Math.max(1, Number(body?.quantity ?? 1));
  if (!productId) return apiError(request, "productId is required.");

  const product = await query<{ status: string; stock: number }>(
    `SELECT p.status, COALESCE(i.quantity_on_hand - i.quantity_reserved, 0)::int AS stock
     FROM products p
     LEFT JOIN inventory i ON i.product_id = p.id
     WHERE p.id = $1`,
    [productId],
  );
  const row = product.rows[0];
  if (!row || row.status !== "active" || row.stock < 1) {
    return apiError(request, "This product is unavailable.", 409);
  }

  const cartId = await ensureCart(user.id);
  const existing = await query<{ quantity: number }>(
    "SELECT quantity FROM cart_items WHERE cart_id = $1 AND product_id = $2",
    [cartId, productId],
  );
  const nextQuantity = Math.min(row.stock, (existing.rows[0]?.quantity ?? 0) + quantity);
  await query(
    `INSERT INTO cart_items (cart_id, product_id, quantity)
     VALUES ($1, $2, $3)
     ON CONFLICT (cart_id, product_id)
     DO UPDATE SET quantity = $3`,
    [cartId, productId, nextQuantity],
  );
  return json(request, { cart: await getCart(user.id) });
}
