import Link from "next/link";
import { HeaderFrame } from "@/components/shop/header-frame";
import { buttonVariants } from "@/components/ui/button";
import { getSessionUser, type SessionUser } from "@/lib/auth/session";
import { signOutAction } from "@/lib/auth/actions";
import { getCartCount } from "@/lib/cart";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/shop", label: "Home" },
  { href: "/shop/products", label: "Products" },
  { href: "/shop/about", label: "About" },
  { href: "/shop/developers", label: "API" },
  { href: "/shop/contact", label: "Contact" },
];

export async function SiteHeader() {
  let user: SessionUser | null = null;
  try {
    user = await getSessionUser();
  } catch {
    user = null;
  }

  let cartCount = 0;
  try {
    cartCount = await getCartCount(user?.id ?? null);
  } catch {
    cartCount = 0;
  }

  return (
    <HeaderFrame>
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center justify-between gap-6">
          <Link href="/shop" className="font-heading text-xl tracking-tight text-primary">
            Marketlane
          </Link>
          <nav className="hidden items-center gap-4 text-sm md:flex">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-muted-foreground hover:text-foreground"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <form action="/shop/products" className="block">
            <input
              type="search"
              name="q"
              placeholder="Search"
              className="h-8 w-36 rounded-lg border border-input bg-background/40 px-2.5 text-sm sm:w-44"
            />
          </form>
          <Link href="/shop/cart" className={cn(buttonVariants({ variant: "outline" }))}>
            Cart{cartCount > 0 ? ` (${cartCount})` : ""}
          </Link>
          {user ? (
            <>
              <Link
                href="/shop/account"
                className={cn(buttonVariants({ variant: "ghost" }))}
              >
                Account
              </Link>
              <form action={signOutAction}>
                <button
                  type="submit"
                  className={cn(buttonVariants({ variant: "outline" }))}
                >
                  Sign out
                </button>
              </form>
            </>
          ) : (
            <Link href="/shop/login" className={cn(buttonVariants())}>
              Sign in
            </Link>
          )}
        </div>
      </div>
      <nav className="mx-auto flex w-full max-w-6xl gap-4 overflow-x-auto px-4 pb-3 text-sm md:hidden">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="whitespace-nowrap text-muted-foreground"
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </HeaderFrame>
  );
}
