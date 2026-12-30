import Link from "next/link";
import { signOutAction } from "@/lib/auth/actions";
import { hasPermission, type SessionUser } from "@/lib/auth/session";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/admin/dashboard", label: "Dashboard", permission: null },
  { href: "/admin/users", label: "Users", permission: "users.manage" },
  { href: "/admin/sellers", label: "Sellers", permission: "sellers.manage" },
  { href: "/admin/products", label: "Products", permission: "products.manage" },
  { href: "/admin/orders", label: "Orders", permission: "orders.manage" },
  { href: "/admin/inventory", label: "Inventory", permission: "inventory.manage" },
  { href: "/admin/payments", label: "Payments", permission: "payments.manage" },
  {
    href: "/admin/order-analytics",
    label: "Order analytics",
    permission: "analytics.global",
  },
  { href: "/admin/hero", label: "Homepage slides", permission: "settings.manage" },
  { href: "/admin/settings", label: "Settings", permission: "settings.manage" },
] as const;

function canSeeNavItem(user: SessionUser, permission: string | null) {
  if (!permission) return true;
  if (user.roles.includes("seller") && permission === "analytics.global") {
    return (
      user.permissions.includes("analytics.seller") ||
      hasPermission(user, "analytics.global")
    );
  }
  if (user.roles.includes("seller") && permission === "products.manage") {
    return user.permissions.includes("seller.own") || hasPermission(user, permission);
  }
  if (user.roles.includes("seller") && permission === "orders.manage") {
    return user.permissions.includes("seller.own") || hasPermission(user, permission);
  }
  if (user.roles.includes("seller") && permission === "inventory.manage") {
    return user.permissions.includes("seller.own") || hasPermission(user, permission);
  }
  return hasPermission(user, permission);
}

export function AdminShell({
  user,
  children,
}: {
  user: SessionUser;
  children: React.ReactNode;
}) {
  const visibleItems = navItems.filter((item) =>
    canSeeNavItem(user, item.permission),
  );

  return (
    <div className="flex min-h-full flex-1 flex-col md:flex-row">
      <aside className="border-b bg-sidebar md:w-64 md:border-r md:border-b-0">
        <div className="flex items-center justify-between px-4 py-4">
          <Link href="/admin/dashboard" className="font-heading text-lg text-primary">
            Marketlane Admin
          </Link>
        </div>
        <nav className="flex gap-2 overflow-x-auto px-3 pb-3 md:flex-col md:overflow-visible">
          {visibleItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex flex-col gap-3 border-b px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium">{user.fullName || user.email}</p>
            <p className="text-xs text-muted-foreground">
              {user.roles.join(", ") || "No roles assigned"}
            </p>
          </div>
          <div className="flex gap-2">
            <Link href="/shop" className={cn(buttonVariants({ variant: "outline" }))}>
              View storefront
            </Link>
            <form action={signOutAction}>
              <button
                type="submit"
                className={cn(buttonVariants({ variant: "ghost" }))}
              >
                Sign out
              </button>
            </form>
          </div>
        </header>
        <div className="flex-1 p-4 md:p-6">{children}</div>
      </div>
    </div>
  );
}
