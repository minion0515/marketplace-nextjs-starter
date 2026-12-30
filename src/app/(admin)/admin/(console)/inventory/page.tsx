import { redirect } from "next/navigation";
import { PageIntro } from "@/components/page-states";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { requireDashboardUser } from "@/lib/auth/session";
import { listInventory } from "@/lib/admin";
import { updateInventoryAction } from "@/lib/admin-actions";

export const metadata = { title: "Inventory" };

export default async function AdminInventoryPage() {
  const user = await requireDashboardUser();
  const allowed =
    user.roles.includes("super_admin") ||
    user.permissions.includes("inventory.manage") ||
    user.permissions.includes("seller.own");

  if (!allowed) {
    redirect("/admin/dashboard");
  }

  const rows = await listInventory(user);

  return (
    <div className="space-y-6">
      <PageIntro title="Inventory" description="Review stock and update on-hand quantities." />
      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-muted/50">
            <tr>
              <th className="px-4 py-3 font-medium">Product</th>
              <th className="px-4 py-3 font-medium">SKU</th>
              <th className="px-4 py-3 font-medium">Seller</th>
              <th className="px-4 py-3 font-medium">On hand</th>
              <th className="px-4 py-3 font-medium">Update</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.product_id} className="border-b last:border-0">
                <td className="px-4 py-3">
                  {row.name}
                  {row.quantity_on_hand <= row.low_stock_threshold ? (
                    <span className="ml-2 text-xs text-destructive">Low stock</span>
                  ) : null}
                </td>
                <td className="px-4 py-3">{row.sku}</td>
                <td className="px-4 py-3">{row.seller_name}</td>
                <td className="px-4 py-3">{row.quantity_on_hand}</td>
                <td className="px-4 py-3">
                  <form action={updateInventoryAction} className="flex gap-2">
                    <input type="hidden" name="productId" value={row.product_id} />
                    <Input
                      type="number"
                      name="quantity"
                      min={0}
                      defaultValue={row.quantity_on_hand}
                      className="w-24"
                    />
                    <Button type="submit" variant="outline">
                      Save
                    </Button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
