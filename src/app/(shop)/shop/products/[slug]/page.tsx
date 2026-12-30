import Image from "next/image";
import { notFound } from "next/navigation";
import { AddToCartForm } from "@/components/shop/add-to-cart-form";
import { ProductCard } from "@/components/shop/product-card";
import { Badge } from "@/components/ui/badge";
import { getProductBySlug, listRelatedProducts } from "@/lib/catalog";
import { formatMoney } from "@/lib/money";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  return { title: product?.name ?? "Product" };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();
  const related = await listRelatedProducts(product.categorySlug, product.slug);

  return (
    <div className="space-y-10">
      <div className="grid gap-8 lg:grid-cols-2">
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-muted">
          {product.imageUrl ? (
            <Image
              src={product.imageUrl}
              alt={product.name}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
              preload
            />
          ) : null}
        </div>
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {product.categoryName ? <Badge variant="secondary">{product.categoryName}</Badge> : null}
            {product.sellerName ? <Badge variant="outline">{product.sellerName}</Badge> : null}
          </div>
          <h1 className="font-heading text-3xl tracking-tight sm:text-4xl">{product.name}</h1>
          <div className="flex items-baseline gap-3">
            <p className="font-heading text-3xl text-primary">{formatMoney(product.price)}</p>
            {product.compareAtPrice ? (
              <p className="text-muted-foreground line-through">
                {formatMoney(product.compareAtPrice)}
              </p>
            ) : null}
          </div>
          <p className="text-muted-foreground">{product.description}</p>
          <p className="text-sm text-muted-foreground">
            SKU {product.sku} · {product.stock > 0 ? `${product.stock} available` : "Out of stock"}
          </p>
          <AddToCartForm productId={product.id} stock={product.stock} />
          {product.sellerDescription ? (
            <p className="text-sm text-muted-foreground">{product.sellerDescription}</p>
          ) : null}
        </div>
      </div>
      {related.length > 0 ? (
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">More in {product.categoryName}</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
