import Image from "next/image";
import Link from "next/link";
import { EmptyState, PageIntro } from "@/components/page-states";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { requireUser } from "@/lib/auth/session";
import { getCart } from "@/lib/cart";
import { formatMoney } from "@/lib/money";
import { updateCartItemAction } from "@/lib/shop-actions";
import { cn } from "@/lib/utils";

export const metadata = { title: "Cart" };

export default async function CartPage() {
  const user = await requireUser("/shop/login?next=/shop/cart");
  const cart = await getCart(user.id);

  if (cart.items.length === 0) {
    return (
      <div className="space-y-6">
        <PageIntro title="Your cart" description="Items you add will appear here before checkout." />
        <EmptyState
          title="Cart is empty"
          description="Browse the catalog and add products after signing in."
        />
        <Link href="/shop/products" className={cn(buttonVariants())}>
          Continue shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
      <div className="space-y-4">
        <PageIntro title="Your cart" description="Update quantities or continue to checkout." />
        {cart.items.map((item) => (
          <div key={item.id} className="flex flex-col gap-4 rounded-xl border p-4 sm:flex-row">
            <div className="relative h-24 w-24 overflow-hidden rounded-lg bg-muted">
              {item.imageUrl ? (
                <Image src={item.imageUrl} alt={item.name} fill sizes="96px" className="object-cover" />
              ) : null}
            </div>
            <div className="flex-1 space-y-2">
              <Link href={`/shop/products/${item.slug}`} className="font-medium hover:underline">
                {item.name}
              </Link>
              <p className="text-sm text-muted-foreground">{formatMoney(item.unitPrice)}</p>
              <form action={updateCartItemAction} className="flex flex-wrap items-center gap-2">
                <input type="hidden" name="itemId" value={item.id} />
                <Input
                  type="number"
                  name="quantity"
                  min={0}
                  max={item.stock}
                  defaultValue={item.quantity}
                  className="w-20"
                />
                <Button type="submit" variant="outline">
                  Update
                </Button>
              </form>
            </div>
            <p className="font-medium">{formatMoney(item.lineTotal)}</p>
          </div>
        ))}
      </div>
      <aside className="h-fit space-y-3 rounded-xl border p-4">
        <h2 className="font-medium">Order summary</h2>
        <SummaryRow label="Subtotal" value={formatMoney(cart.subtotal)} />
        <SummaryRow label="Shipping" value={formatMoney(cart.shipping)} />
        <SummaryRow label="Tax" value={formatMoney(cart.tax)} />
        <SummaryRow label="Total" value={formatMoney(cart.grandTotal)} strong />
        <Link href="/shop/checkout" className={cn(buttonVariants(), "w-full")}>
          Checkout
        </Link>
      </aside>
    </div>
  );
}

function SummaryRow({
  label,
  value,
  strong,
}: {
  label: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <div className={`flex justify-between text-sm ${strong ? "font-semibold" : ""}`}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}
