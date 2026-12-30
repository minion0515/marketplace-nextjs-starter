import Link from "next/link";
import { redirect } from "next/navigation";
import { PageIntro } from "@/components/page-states";
import { buttonVariants } from "@/components/ui/button";
import { requireDashboardUser } from "@/lib/auth/session";
import { listAdminProducts } from "@/lib/admin";
import { formatMoney } from "@/lib/money";
import { cn } from "@/lib/utils";

export const metadata = { title: "Products" };

export default async function AdminProductsPage() {
  const user = await requireDashboardUser();
  const allowed =
    user.roles.includes("super_admin") ||
    user.permissions.includes("products.manage") ||
    user.permissions.includes("seller.own");

  if (!allowed) {
    redirect("/admin/dashboard");
  }

  const products = await listAdminProducts(user);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <PageIntro
          title="Products"
          description="Create, edit, and review catalog listings and stock."
        />
        <Link href="/admin/products/new" className={cn(buttonVariants())}>
          Add product
        </Link>
      </div>
      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-muted/50">
            <tr>
              <th className="px-4 py-3 font-medium">Product</th>
              <th className="px-4 py-3 font-medium">SKU</th>
              <th className="px-4 py-3 font-medium">Seller</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Price</th>
              <th className="px-4 py-3 font-medium">Stock</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id} className="border-b last:border-0">
                <td className="px-4 py-3">
                  <Link href={`/admin/products/${product.id}`} className="underline underline-offset-4">
                    {product.name}
                  </Link>
                </td>
                <td className="px-4 py-3">{product.sku}</td>
                <td className="px-4 py-3">{product.seller_name}</td>
                <td className="px-4 py-3 capitalize">{product.status}</td>
                <td className="px-4 py-3">{formatMoney(product.base_price)}</td>
                <td className="px-4 py-3">{product.stock}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
