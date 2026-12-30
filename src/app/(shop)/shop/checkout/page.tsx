import Link from "next/link";
import { CheckoutForm } from "@/components/shop/checkout-form";
import { EmptyState, PageIntro } from "@/components/page-states";
import { buttonVariants } from "@/components/ui/button";
import { requireUser } from "@/lib/auth/session";
import { getCart, getDefaultAddress } from "@/lib/cart";
import { formatMoney } from "@/lib/money";
import { cn } from "@/lib/utils";

export const metadata = {
  title: "Checkout",
};

export default async function ShopCheckoutPage() {
  const user = await requireUser("/shop/login?next=/shop/checkout");
  const [cart, address] = await Promise.all([
    getCart(user.id),
    getDefaultAddress(user.id),
  ]);

  if (cart.items.length === 0) {
    return (
      <div className="space-y-6">
        <PageIntro title="Checkout" description="Review your cart before placing an order." />
        <EmptyState title="Cart is empty" description="Add products before checking out." />
        <Link href="/shop/products" className={cn(buttonVariants())}>
          Browse products
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
      <div className="space-y-6">
        <PageIntro
          title="Checkout"
          description="Confirm shipping details. Demo payment marks the order as paid immediately."
        />
        <CheckoutForm address={address} />
      </div>
      <aside className="h-fit space-y-3 rounded-xl border p-4">
        <h2 className="font-medium">Your order</h2>
        {cart.items.map((item) => (
          <div key={item.id} className="flex justify-between gap-3 text-sm">
            <span>
              {item.name} × {item.quantity}
            </span>
            <span>{formatMoney(item.lineTotal)}</span>
          </div>
        ))}
        <div className="space-y-1 border-t pt-3 text-sm">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span>{formatMoney(cart.subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span>Shipping</span>
            <span>{formatMoney(cart.shipping)}</span>
          </div>
          <div className="flex justify-between">
            <span>Tax</span>
            <span>{formatMoney(cart.tax)}</span>
          </div>
          <div className="flex justify-between font-semibold">
            <span>Total</span>
            <span>{formatMoney(cart.grandTotal)}</span>
          </div>
        </div>
      </aside>
    </div>
  );
}
