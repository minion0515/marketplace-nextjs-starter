import Link from "next/link";
import { EmptyState, PageIntro } from "@/components/page-states";
import { Badge } from "@/components/ui/badge";
import { requireUser } from "@/lib/auth/session";
import { listCustomerOrders } from "@/lib/admin";
import { formatDate, formatMoney } from "@/lib/money";

export const metadata = {
  title: "Account",
};

export default async function ShopAccountPage() {
  const user = await requireUser("/shop/login");
  const orders = await listCustomerOrders(user.id);

  return (
    <div className="space-y-6">
      <PageIntro
        title="Your account"
        description="Review your profile, roles, and order history."
      />
      <div className="space-y-2 rounded-xl border p-4">
        <p className="font-medium">{user.fullName || "Customer"}</p>
        <p className="text-sm text-muted-foreground">{user.email}</p>
        <div className="flex flex-wrap gap-2">
          {user.roles.map((role) => (
            <Badge key={role} variant="secondary">
              {role}
            </Badge>
          ))}
        </div>
      </div>
      {orders.length === 0 ? (
        <EmptyState
          title="No orders yet"
          description="Completed checkouts will appear here with status and totals."
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/50">
              <tr>
                <th className="px-4 py-3 font-medium">Order</th>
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
                    <Link href={`/shop/orders/${order.id}`} className="underline underline-offset-4">
                      {order.order_number}
                    </Link>
                  </td>
                  <td className="px-4 py-3 capitalize">{order.status}</td>
                  <td className="px-4 py-3 capitalize">{order.payment_status}</td>
                  <td className="px-4 py-3">{formatMoney(order.grand_total)}</td>
                  <td className="px-4 py-3">
                    {formatDate(order.created_at)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
