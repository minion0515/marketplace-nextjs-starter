import Link from "next/link";
import { redirect } from "next/navigation";
import { PageIntro } from "@/components/page-states";
import { requireDashboardUser } from "@/lib/auth/session";
import { listAdminOrders } from "@/lib/admin";
import { formatDate, formatMoney } from "@/lib/money";

export const metadata = { title: "Orders" };

export default async function AdminOrdersPage() {
  const user = await requireDashboardUser();
  const allowed =
    user.roles.includes("super_admin") ||
    user.permissions.includes("orders.manage") ||
    user.permissions.includes("seller.own");

  if (!allowed) {
    redirect("/admin/dashboard");
  }

  const orders = await listAdminOrders(user);

  return (
    <div className="space-y-6">
      <PageIntro title="Orders" description="Search fulfillment status and open an order for details." />
      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-muted/50">
            <tr>
              <th className="px-4 py-3 font-medium">Order</th>
              <th className="px-4 py-3 font-medium">Customer</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Payment</th>
              <th className="px-4 py-3 font-medium">Total</th>
              <th className="px-4 py-3 font-medium">Date</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id} className="border-b last:border-0">
                <td className="px-4 py-3">
                  <Link href={`/admin/orders/${order.id}`} className="underline underline-offset-4">
                    {order.order_number}
                  </Link>
                </td>
                <td className="px-4 py-3">{order.customer_name}</td>
                <td className="px-4 py-3 capitalize">{order.status}</td>
                <td className="px-4 py-3 capitalize">{order.payment_status}</td>
                <td className="px-4 py-3">{formatMoney(order.grand_total)}</td>
                <td className="px-4 py-3">{formatDate(order.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
