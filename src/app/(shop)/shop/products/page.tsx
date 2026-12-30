import Link from "next/link";
import { ProductCard } from "@/components/shop/product-card";
import { EmptyState, PageIntro } from "@/components/page-states";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { listCategories, listProducts } from "@/lib/catalog";
import { cn } from "@/lib/utils";

export const metadata = { title: "Products" };

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; sort?: string }>;
}) {
  const params = await searchParams;
  const [categories, products] = await Promise.all([
    listCategories(),
    listProducts({
      q: params.q,
      category: params.category,
      sort: params.sort,
    }),
  ]);

  return (
    <div className="space-y-6">
      <PageIntro
        title="All products"
        description={`${products.length} listings from independent sellers. Search by name, browse a category, or sort by price.`}
      />
      <form className="grid gap-3 rounded-2xl border bg-card p-4 md:grid-cols-[1fr_180px_160px_auto]">
        <Input name="q" placeholder="Search products" defaultValue={params.q ?? ""} />
        <select
          name="category"
          defaultValue={params.category ?? ""}
          className="h-8 rounded-lg border border-input bg-background px-2.5 text-sm"
        >
          <option value="">All categories</option>
          {categories.map((category) => (
            <option key={category.id} value={category.slug}>
              {category.name}
            </option>
          ))}
        </select>
        <select
          name="sort"
          defaultValue={params.sort ?? ""}
          className="h-8 rounded-lg border border-input bg-background px-2.5 text-sm"
        >
          <option value="">Featured</option>
          <option value="name">Name</option>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
        </select>
        <Button type="submit">Filter</Button>
      </form>
      <div className="flex flex-wrap gap-2">
        <Link
          href="/shop/products"
          className={cn(
            "rounded-full border px-3 py-1 text-sm",
            !params.category ? "border-primary bg-primary text-primary-foreground" : "hover:bg-muted",
          )}
        >
          All
        </Link>
        {categories.map((category) => (
          <Link
            key={category.id}
            href={`/shop/products?category=${category.slug}`}
            className={cn(
              "rounded-full border px-3 py-1 text-sm",
              params.category === category.slug
                ? "border-secondary bg-secondary text-secondary-foreground"
                : "hover:bg-muted",
            )}
          >
            {category.name}
          </Link>
        ))}
      </div>
      {products.length === 0 ? (
        <EmptyState
          title="No products matched"
          description="Try another search term or clear the category filter."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
