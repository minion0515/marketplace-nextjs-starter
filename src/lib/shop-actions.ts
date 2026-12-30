"use server";

import { revalidatePath } from "next/cache";
import { redirect, unstable_rethrow } from "next/navigation";
import { query } from "@/lib/db";
import { requireUser } from "@/lib/auth/session";
import { ensureCart, getCart } from "@/lib/cart";
import { placeOrderForUser } from "@/lib/checkout";

export type ActionState = { error?: string; success?: string };

export async function addToCartAction(formData: FormData) {
  const user = await requireUser("/shop/login");
  const productId = String(formData.get("productId") ?? "");
  const quantity = Math.max(1, Number(formData.get("quantity") ?? 1));
  if (!productId) {
    return;
  }

  const product = await query<{
    id: string;
    stock: number;
    status: string;
  }>(
    `SELECT p.id, p.status,
            COALESCE(i.quantity_on_hand - i.quantity_reserved, 0)::int AS stock
     FROM products p
     LEFT JOIN inventory i ON i.product_id = p.id
     WHERE p.id = $1`,
    [productId],
  );
  const row = product.rows[0];
  if (!row || row.status !== "active" || row.stock < 1) {
    redirect("/shop/products?error=unavailable");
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
  revalidatePath("/shop/cart");
  revalidatePath("/shop");
  redirect("/shop/cart");
}

export async function updateCartItemAction(formData: FormData) {
  const user = await requireUser("/shop/login");
  const itemId = String(formData.get("itemId") ?? "");
  const quantity = Number(formData.get("quantity") ?? 0);
  const cart = await getCart(user.id);
  const item = cart.items.find((entry) => entry.id === itemId);
  if (!item) return;

  if (quantity <= 0) {
    await query("DELETE FROM cart_items WHERE id = $1 AND cart_id = $2", [
      itemId,
      cart.cartId,
    ]);
  } else {
    await query(
      "UPDATE cart_items SET quantity = $1 WHERE id = $2 AND cart_id = $3",
      [Math.min(quantity, item.stock), itemId, cart.cartId],
    );
  }
  revalidatePath("/shop/cart");
  revalidatePath("/shop/checkout");
}

export async function placeOrderAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser("/shop/login");

  try {
    const { orderId } = await placeOrderForUser(user.id, {
      fullName: String(formData.get("fullName") ?? ""),
      line1: String(formData.get("line1") ?? ""),
      line2: String(formData.get("line2") ?? ""),
      city: String(formData.get("city") ?? ""),
      region: String(formData.get("region") ?? ""),
      postalCode: String(formData.get("postalCode") ?? ""),
      country: String(formData.get("country") ?? "US"),
      phone: String(formData.get("phone") ?? ""),
    });
    revalidatePath("/shop/cart");
    revalidatePath("/shop/account");
    revalidatePath("/admin/dashboard");
    redirect(`/shop/orders/${orderId}`);
  } catch (error) {
    unstable_rethrow(error);
    if (error instanceof Error && error.message === "STOCK") {
      return { error: "One or more items no longer have enough stock." };
    }
    if (error instanceof Error && error.message === "EMPTY_CART") {
      return { error: "Your cart is empty." };
    }
    if (error instanceof Error && error.message === "ADDRESS") {
      return { error: "Enter a complete shipping address." };
    }
    return { error: "Checkout could not be completed. Please try again." };
  }
}
