import { SiteFooter } from "@/components/shop/site-footer";
import { SiteHeader } from "@/components/shop/site-header";
import { ShopMain } from "@/components/shop/shop-main";

export const dynamic = "force-dynamic";

export default function ShopLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-full flex-1 flex-col">
      <SiteHeader />
      <ShopMain>{children}</ShopMain>
      <SiteFooter />
    </div>
  );
}
