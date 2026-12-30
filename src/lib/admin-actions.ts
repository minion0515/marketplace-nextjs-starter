"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { query } from "@/lib/db";
import { requireDashboardUser, requirePermission } from "@/lib/auth/session";
import { isStaff } from "@/lib/auth/roles";
import { getAdminProduct } from "@/lib/admin";

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 80);
}

export async function saveProductAction(formData: FormData) {
  const user = await requireDashboardUser();
  const canManage =
    user.roles.includes("super_admin") ||
    user.permissions.includes("products.manage") ||
    user.permissions.includes("seller.own");
  if (!canManage) redirect("/admin/dashboard");

  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const sku = String(formData.get("sku") ?? "").trim();
  const status = String(formData.get("status") ?? "draft");
  const basePrice = Number(formData.get("basePrice") ?? 0);
  const compareAt = String(formData.get("compareAtPrice") ?? "").trim();
  const imageUrl = String(formData.get("imageUrl") ?? "").trim();
  const categoryId = String(formData.get("categoryId") ?? "") || null;
  const featured = formData.get("featured") === "on";
  const stock = Math.max(0, Number(formData.get("stock") ?? 0));
  const requestedSellerId = String(formData.get("sellerId") ?? "");
  const sellerId = isStaff(user.roles)
    ? requestedSellerId || user.sellerId
    : user.sellerId;

  if (!name || !sku || !sellerId || Number.isNaN(basePrice) || basePrice < 0) {
    redirect(id ? `/admin/products/${id}?error=invalid` : "/admin/products/new?error=invalid");
  }

  const slugBase = slugify(name) || sku.toLowerCase();

  if (id) {
    const existing = await getAdminProduct(user, id);
    if (!existing) redirect("/admin/products");
    await query(
      `UPDATE products
       SET name = $1, description = $2, sku = $3, status = $4, base_price = $5,
           compare_at_price = $6, image_url = $7, category_id = $8, featured = $9,
           seller_id = $10, updated_at = timezone('utc', now())
       WHERE id = $11`,
      [
        name,
        description,
        sku,
        status,
        basePrice,
        compareAt ? Number(compareAt) : null,
        imageUrl || null,
        categoryId,
        featured,
        sellerId,
        id,
      ],
    );
    await query(
      `UPDATE inventory SET quantity_on_hand = $1, updated_at = timezone('utc', now())
       WHERE product_id = $2`,
      [stock, id],
    );
    revalidatePath("/admin/products");
    revalidatePath("/shop/products");
    redirect("/admin/products");
  }

  const created = await query<{ id: string }>(
    `INSERT INTO products (
       seller_id, category_id, name, slug, description, sku, status,
       base_price, compare_at_price, image_url, featured
     ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
     RETURNING id`,
    [
      sellerId,
      categoryId,
      name,
      `${slugBase}-${Date.now().toString().slice(-4)}`,
      description,
      sku,
      status,
      basePrice,
      compareAt ? Number(compareAt) : null,
      imageUrl || null,
      featured,
    ],
  );
  await query(
    "INSERT INTO inventory (product_id, quantity_on_hand) VALUES ($1, $2)",
    [created.rows[0].id, stock],
  );
  revalidatePath("/admin/products");
  revalidatePath("/shop/products");
  redirect("/admin/products");
}

export async function updateOrderStatusAction(formData: FormData) {
  const user = await requireDashboardUser();
  const orderId = String(formData.get("orderId") ?? "");
  const status = String(formData.get("status") ?? "");
  const allowed = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"];
  if (!orderId || !allowed.includes(status)) return;

  if (isStaff(user.roles)) {
    await query(
      `UPDATE orders SET status = $1, updated_at = timezone('utc', now()) WHERE id = $2`,
      [status, orderId],
    );
    await query("UPDATE seller_orders SET status = $1 WHERE order_id = $2", [status, orderId]);
  } else if (user.sellerId) {
    await query(
      "UPDATE seller_orders SET status = $1 WHERE order_id = $2 AND seller_id = $3",
      [status, orderId, user.sellerId],
    );
  }
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${orderId}`);
}

export async function updateInventoryAction(formData: FormData) {
  const user = await requireDashboardUser();
  const productId = String(formData.get("productId") ?? "");
  const quantity = Math.max(0, Number(formData.get("quantity") ?? 0));
  if (!productId) return;

  if (!isStaff(user.roles)) {
    const owned = await query(
      "SELECT id FROM products WHERE id = $1 AND seller_id = $2",
      [productId, user.sellerId],
    );
    if (!owned.rows[0]) return;
  }

  await query(
    `UPDATE inventory
     SET quantity_on_hand = $1, updated_at = timezone('utc', now())
     WHERE product_id = $2`,
    [quantity, productId],
  );
  revalidatePath("/admin/inventory");
}

export async function updateUserStatusAction(formData: FormData) {
  await requirePermission("users.manage");
  const userId = String(formData.get("userId") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!userId || !["active", "suspended", "pending"].includes(status)) return;
  await query(
    "UPDATE users SET account_status = $1, updated_at = timezone('utc', now()) WHERE id = $2",
    [status, userId],
  );
  revalidatePath("/admin/users");
}

export async function updateSellerStatusAction(formData: FormData) {
  await requirePermission("sellers.manage");
  const sellerId = String(formData.get("sellerId") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!sellerId || !["pending", "approved", "suspended", "rejected"].includes(status)) return;
  await query(
    "UPDATE sellers SET status = $1, updated_at = timezone('utc', now()) WHERE id = $2",
    [status, sellerId],
  );
  revalidatePath("/admin/sellers");
}

export async function updateSettingsAction(formData: FormData) {
  await requirePermission("settings.manage");
  const shipping = Number(formData.get("shippingFlat") ?? 8);
  const taxRate = Number(formData.get("taxRate") ?? 0.08);
  const freeShipping = Number(formData.get("freeShippingMinimum") ?? 75);
  await query(
    `INSERT INTO site_settings (key, value) VALUES ('shipping_flat', $1::jsonb)
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`,
    [JSON.stringify(shipping)],
  );
  await query(
    `INSERT INTO site_settings (key, value) VALUES ('tax_rate', $1::jsonb)
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`,
    [JSON.stringify(taxRate)],
  );
  await query(
    `INSERT INTO site_settings (key, value) VALUES ('free_shipping_minimum', $1::jsonb)
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`,
    [JSON.stringify(freeShipping)],
  );
  revalidatePath("/admin/settings");
  revalidatePath("/shop/checkout");
}

export async function saveHeroSlideAction(formData: FormData) {
  await requirePermission("settings.manage");
  const id = String(formData.get("id") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const subtitle = String(formData.get("subtitle") ?? "").trim();
  const imageUrl = String(formData.get("imageUrl") ?? "").trim();
  const ctaLabel = String(formData.get("ctaLabel") ?? "").trim();
  const ctaHref = String(formData.get("ctaHref") ?? "").trim();
  const sortOrder = Number(formData.get("sortOrder") ?? 0);
  const isActive = formData.get("isActive") === "on";

  if (!title || !imageUrl) {
    redirect("/admin/hero?error=invalid");
  }

  if (id) {
    await query(
      `UPDATE hero_slides
       SET title = $1, subtitle = $2, image_url = $3, cta_label = $4,
           cta_href = $5, sort_order = $6, is_active = $7
       WHERE id = $8`,
      [
        title,
        subtitle || null,
        imageUrl,
        ctaLabel || null,
        ctaHref || null,
        Number.isNaN(sortOrder) ? 0 : sortOrder,
        isActive,
        id,
      ],
    );
  } else {
    await query(
      `INSERT INTO hero_slides (title, subtitle, image_url, cta_label, cta_href, sort_order, is_active)
       VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      [
        title,
        subtitle || null,
        imageUrl,
        ctaLabel || null,
        ctaHref || null,
        Number.isNaN(sortOrder) ? 0 : sortOrder,
        isActive,
      ],
    );
  }

  revalidatePath("/admin/hero");
  revalidatePath("/shop");
  revalidatePath("/api/hero");
  redirect("/admin/hero");
}

export async function deleteHeroSlideAction(formData: FormData) {
  await requirePermission("settings.manage");
  const id = String(formData.get("id") ?? "");
  if (!id) redirect("/admin/hero");
  await query("DELETE FROM hero_slides WHERE id = $1", [id]);
  revalidatePath("/admin/hero");
  revalidatePath("/shop");
  revalidatePath("/api/hero");
  redirect("/admin/hero");
}
