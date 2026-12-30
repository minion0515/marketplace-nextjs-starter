import Image from "next/image";
import Link from "next/link";
import { HeroCarousel } from "@/components/shop/hero-carousel";
import { ProductCard } from "@/components/shop/product-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getCatalogStats, listCategories, listProducts } from "@/lib/catalog";
import { listHeroSlides } from "@/lib/hero";

const categoryAccents = [
  "from-secondary/40",
  "from-accent/40",
  "from-primary/40",
  "from-chart-4/40",
  "from-chart-5/40",
];

export default async function ShopHomePage() {
  const [slides, categories, featured, stats] = await Promise.all([
    listHeroSlides(true).catch(() => []),
    listCategories(),
    listProducts({ featured: true }),
    getCatalogStats(),
  ]);
  const heroSlides =
    slides.length > 0
      ? slides
      : [
          {
            id: "fallback",
            title: "Independent goods, one marketplace",
            subtitle:
              "Audio, home, outdoor, and daily rituals from North & Pine and Harbor & Co.",
            imageUrl: "/hero/storefront.jpg",
            ctaLabel: "Browse catalog",
            ctaHref: "/shop/products",
          },
        ];

  return (
    <div>
      <HeroCarousel slides={heroSlides} />

      <div className="mx-auto w-full max-w-6xl space-y-12 px-4 py-12">
        <section className="grid gap-4 rounded-2xl border border-border/80 bg-card/80 p-5 sm:grid-cols-3">
          <Stat label="Curated products" value={String(stats.products)} tone="text-primary" />
          <Stat label="Independent sellers" value={String(stats.sellers)} tone="text-secondary" />
          <Stat label="Shopping categories" value={String(stats.categories)} tone="text-accent" />
        </section>

        <section className="space-y-4">
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-heading text-2xl">Shop by category</h2>
            <Link href="/shop/products" className="text-sm text-primary underline-offset-4 hover:underline">
              View all
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((category, index) => (
              <Link key={category.id} href={`/shop/products?category=${category.slug}`}>
                <Card className="h-full overflow-hidden transition-transform hover:-translate-y-0.5">
                  <div className="relative aspect-[4/3] bg-muted">
                    {category.imageUrl ? (
                      <Image
                        src={category.imageUrl}
                        alt={category.name}
                        fill
                        sizes="(max-width: 768px) 50vw, 25vw"
                        className="object-cover"
                      />
                    ) : null}
                    <div
                      className={`absolute inset-0 bg-gradient-to-t ${categoryAccents[index % categoryAccents.length]} to-transparent`}
                    />
                  </div>
                  <CardHeader>
                    <CardTitle>{category.name}</CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm text-muted-foreground">
                    {category.description}
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="font-heading text-2xl">Featured products</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featured.slice(0, 6).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: string;
}) {
  return (
    <div className="space-y-1">
      <p className={`font-heading text-3xl ${tone}`}>{value}</p>
      <p className="text-sm text-muted-foreground">{label}</p>
    </div>
  );
}
