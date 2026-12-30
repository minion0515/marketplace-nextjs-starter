import "server-only";

import { query } from "@/lib/db";
import { toNumber } from "@/lib/money";

export type Category = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
};

export type ProductCard = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  compareAtPrice: number | null;
  imageUrl: string | null;
  featured: boolean;
  categoryName: string | null;
  categorySlug: string | null;
  sellerName: string | null;
  stock: number;
};

export type ProductDetail = ProductCard & {
  sku: string;
  sellerSlug: string | null;
  sellerDescription: string | null;
};

type ProductRow = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  base_price: string;
  compare_at_price: string | null;
  image_url: string | null;
  featured: boolean;
  category_name: string | null;
  category_slug: string | null;
  seller_name: string | null;
  stock: number;
  sku?: string;
  seller_slug?: string | null;
  seller_description?: string | null;
};

function mapProduct(row: ProductRow): ProductDetail {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    price: toNumber(row.base_price),
    compareAtPrice: row.compare_at_price ? toNumber(row.compare_at_price) : null,
    imageUrl: row.image_url,
    featured: row.featured,
    categoryName: row.category_name,
    categorySlug: row.category_slug,
    sellerName: row.seller_name,
    stock: Number(row.stock ?? 0),
    sku: row.sku ?? "",
    sellerSlug: row.seller_slug ?? null,
    sellerDescription: row.seller_description ?? null,
  };
}

const productSelect = `
  SELECT p.id, p.name, p.slug, p.description, p.base_price, p.compare_at_price,
         p.image_url, p.featured, p.sku,
         c.name AS category_name, c.slug AS category_slug,
         sp.store_name AS seller_name, sp.slug AS seller_slug,
         sp.description AS seller_description,
         COALESCE(i.quantity_on_hand - i.quantity_reserved, 0)::int AS stock
  FROM products p
  LEFT JOIN categories c ON c.id = p.category_id
  LEFT JOIN seller_profiles sp ON sp.seller_id = p.seller_id
  LEFT JOIN inventory i ON i.product_id = p.id
`;

export async function listCategories() {
  const result = await query<{
    id: string;
    name: string;
    slug: string;
    description: string | null;
    image_url: string | null;
  }>(
    `SELECT id, name, slug, description, image_url
     FROM categories
     WHERE is_active = true
     ORDER BY sort_order, name`,
  );
  return result.rows.map((row) => ({
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    imageUrl: row.image_url,
  }));
}

export async function listProducts(options?: {
  q?: string;
  category?: string;
  featured?: boolean;
  sort?: string;
}) {
  const filters = ["p.status = 'active'"];
  const params: unknown[] = [];

  if (options?.q) {
    params.push(`%${options.q}%`);
    filters.push(
      `(p.name ILIKE $${params.length} OR p.description ILIKE $${params.length} OR sp.store_name ILIKE $${params.length})`,
    );
  }
  if (options?.category) {
    params.push(options.category);
    filters.push(`c.slug = $${params.length}`);
  }
  if (options?.featured) {
    filters.push("p.featured = true");
  }

  const sort =
    options?.sort === "price-asc"
      ? "p.base_price ASC"
      : options?.sort === "price-desc"
        ? "p.base_price DESC"
        : options?.sort === "name"
          ? "p.name ASC"
          : "p.featured DESC, p.created_at DESC";

  const result = await query<ProductRow>(
    `${productSelect}
     WHERE ${filters.join(" AND ")}
     ORDER BY ${sort}`,
    params,
  );
  return result.rows.map(mapProduct);
}

export async function getProductBySlug(slug: string) {
  const result = await query<ProductRow>(
    `${productSelect}
     WHERE p.slug = $1 AND p.status = 'active'`,
    [slug],
  );
  return result.rows[0] ? mapProduct(result.rows[0]) : null;
}

export async function listRelatedProducts(categorySlug: string | null, slug: string) {
  if (!categorySlug) return [];
  const result = await query<ProductRow>(
    `${productSelect}
     WHERE p.status = 'active' AND c.slug = $1 AND p.slug <> $2
     ORDER BY p.featured DESC, p.name
     LIMIT 4`,
    [categorySlug, slug],
  );
  return result.rows.map(mapProduct);
}

export async function getCatalogStats() {
  const result = await query<{ products: number; sellers: number; categories: number }>(
    `SELECT
       (SELECT COUNT(*)::int FROM products WHERE status = 'active') AS products,
       (SELECT COUNT(*)::int FROM sellers WHERE status = 'approved') AS sellers,
       (SELECT COUNT(*)::int FROM categories WHERE is_active = true) AS categories`,
  );
  return result.rows[0];
}
