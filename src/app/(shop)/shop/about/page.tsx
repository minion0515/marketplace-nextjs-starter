import { PageIntro } from "@/components/page-states";

export const metadata = { title: "About" };

export default function AboutPage() {
  return (
    <div className="max-w-3xl space-y-4">
      <PageIntro
        title="About Marketlane"
        description="Marketlane is a multi-vendor marketplace. Customers shop one storefront while independent sellers fulfill their own orders. The same catalog is also available as a headless JSON API."
      />
      <p className="text-sm leading-6 text-muted-foreground">
        North & Pine focuses on home, kitchen, audio, and office goods. Harbor & Co
        carries travel, outdoor, and beauty products. Every listing is tied to an
        approved seller, live inventory, and a public product page.
      </p>
      <p className="text-sm leading-6 text-muted-foreground">
        Create an account to add items to a cart, check out with a shipping address,
        and review order history. Staff and sellers use a separate administration
        area for catalog, inventory, orders, and daily or monthly analytics.
      </p>
    </div>
  );
}
