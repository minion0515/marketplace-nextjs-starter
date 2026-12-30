import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { ProductCard as ProductCardType } from "@/lib/catalog";
import { formatMoney } from "@/lib/money";

export function ProductCard({ product }: { product: ProductCardType }) {
  return (
    <Link href={`/shop/products/${product.slug}`} className="group block h-full">
      <Card className="h-full overflow-hidden ring-border/80 transition-all hover:-translate-y-0.5 hover:ring-primary/50">
        <div className="relative aspect-[4/3] bg-muted">
          {product.imageUrl ? (
            <Image
              src={product.imageUrl}
              alt={product.name}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
            />
          ) : null}
          {product.featured ? (
            <Badge className="absolute left-3 top-3 bg-primary text-primary-foreground">Featured</Badge>
          ) : null}
        </div>
        <CardContent className="space-y-2 p-4">
          <p className="text-xs uppercase tracking-wide text-secondary">
            {product.categoryName} · {product.sellerName}
          </p>
          <h3 className="line-clamp-2 font-medium leading-snug">{product.name}</h3>
          <div className="flex items-baseline gap-2">
            <span className="font-semibold text-primary">{formatMoney(product.price)}</span>
            {product.compareAtPrice ? (
              <span className="text-sm text-muted-foreground line-through">
                {formatMoney(product.compareAtPrice)}
              </span>
            ) : null}
          </div>
          <p className="text-xs text-muted-foreground">
            {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
          </p>
        </CardContent>
      </Card>
    </Link>
  );
}
