import { apiError, json, options } from "@/lib/api";
import { getSessionUser } from "@/lib/auth/session";
import { getCart } from "@/lib/cart";
import { query } from "@/lib/db";

export async function OPTIONS(request: Request) {
  return options(request);
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ itemId: string }> },
) {
  const user = await getSessionUser();
  if (!user) return apiError(request, "Sign in required.", 401);
  const { itemId } = await params;
  const body = (await request.json().catch(() => null)) as { quantity?: number } | null;
  const quantity = Number(body?.quantity ?? 0);
  const cart = await getCart(user.id);
  const item = cart.items.find((entry) => entry.id === itemId);
  if (!item) return apiError(request, "Cart item not found.", 404);

  if (quantity <= 0) {
    await query("DELETE FROM cart_items WHERE id = $1 AND cart_id = $2", [itemId, cart.cartId]);
  } else {
    await query(
      "UPDATE cart_items SET quantity = $1 WHERE id = $2 AND cart_id = $3",
      [Math.min(quantity, item.stock), itemId, cart.cartId],
    );
  }
  return json(request, { cart: await getCart(user.id) });
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ itemId: string }> },
) {
  const user = await getSessionUser();
  if (!user) return apiError(request, "Sign in required.", 401);
  const { itemId } = await params;
  const cart = await getCart(user.id);
  await query("DELETE FROM cart_items WHERE id = $1 AND cart_id = $2", [itemId, cart.cartId]);
  return json(request, { cart: await getCart(user.id) });
}
