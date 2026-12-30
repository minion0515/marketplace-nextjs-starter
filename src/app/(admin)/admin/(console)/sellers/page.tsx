import { PageIntro } from "@/components/page-states";
import { Button } from "@/components/ui/button";
import { requirePermission } from "@/lib/auth/session";
import { listSellers } from "@/lib/admin";
import { updateSellerStatusAction } from "@/lib/admin-actions";

export const metadata = { title: "Sellers" };

export default async function AdminSellersPage() {
  await requirePermission("sellers.manage");
  const sellers = await listSellers();

  return (
    <div className="space-y-6">
      <PageIntro title="Sellers" description="Review seller profiles and marketplace status." />
      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-muted/50">
            <tr>
              <th className="px-4 py-3 font-medium">Store</th>
              <th className="px-4 py-3 font-medium">Email</th>
              <th className="px-4 py-3 font-medium">Products</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Update</th>
            </tr>
          </thead>
          <tbody>
            {sellers.map((seller) => (
              <tr key={seller.id} className="border-b last:border-0">
                <td className="px-4 py-3">{seller.store_name}</td>
                <td className="px-4 py-3">{seller.email}</td>
                <td className="px-4 py-3">{seller.product_count}</td>
                <td className="px-4 py-3 capitalize">{seller.status}</td>
                <td className="px-4 py-3">
                  <form action={updateSellerStatusAction} className="flex gap-2">
                    <input type="hidden" name="sellerId" value={seller.id} />
                    <select
                      name="status"
                      defaultValue={seller.status}
                      className="h-8 rounded-lg border border-input bg-transparent px-2.5 text-sm"
                    >
                      <option value="pending">Pending</option>
                      <option value="approved">Approved</option>
                      <option value="suspended">Suspended</option>
                      <option value="rejected">Rejected</option>
                    </select>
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
