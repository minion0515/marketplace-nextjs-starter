import { notFound, redirect } from "next/navigation";
import { PageIntro } from "@/components/page-states";
import { Button } from "@/components/ui/button";
import { requireDashboardUser } from "@/lib/auth/session";
import { getAdminOrder } from "@/lib/admin";
import { updateOrderStatusAction } from "@/lib/admin-actions";
import { formatDateTime, formatMoney } from "@/lib/money";

export const metadata = { title: "Order detail" };

const statuses = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"];

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireDashboardUser();
  const allowed =
    user.roles.includes("super_admin") ||
    user.permissions.includes("orders.manage") ||
    user.permissions.includes("seller.own");
  if (!allowed) redirect("/admin/dashboard");

  const { id } = await params;
  const data = await getAdminOrder(user, id);
  if (!data) notFound();
  const { order, items } = data;

  return (
    <div className="space-y-6">
      <PageIntro
        title={`Order ${order.order_number}`}
        description={`${order.customer_email} · ${formatDateTime(order.created_at)} UTC`}
      />
      <form action={updateOrderStatusAction} className="flex flex-wrap items-end gap-3">
        <input type="hidden" name="orderId" value={order.id} />
        <label className="space-y-1 text-sm">
          <span className="text-muted-foreground">Status</span>
          <select
            name="status"
            defaultValue={order.status}
            className="h-8 rounded-lg border border-input bg-transparent px-2.5 text-sm"
          >
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </label>
        <Button type="submit">Update status</Button>
      </form>
      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-muted/50">
            <tr>
              <th className="px-4 py-3 font-medium">Item</th>
              <th className="px-4 py-3 font-medium">Seller</th>
              <th className="px-4 py-3 font-medium">Qty</th>
              <th className="px-4 py-3 font-medium">Total</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id} className="border-b last:border-0">
                <td className="px-4 py-3">
                  {item.product_name}
                  <span className="ml-2 text-muted-foreground">{item.sku}</span>
                </td>
                <td className="px-4 py-3">{item.seller_name}</td>
                <td className="px-4 py-3">{item.quantity}</td>
                <td className="px-4 py-3">{formatMoney(item.line_total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="max-w-sm space-y-1 rounded-xl border p-4 text-sm">
        <div className="flex justify-between"><span>Subtotal</span><span>{formatMoney(order.subtotal)}</span></div>
        <div className="flex justify-between"><span>Shipping</span><span>{formatMoney(order.shipping_total)}</span></div>
        <div className="flex justify-between"><span>Tax</span><span>{formatMoney(order.tax_total)}</span></div>
        <div className="flex justify-between font-semibold"><span>Total</span><span>{formatMoney(order.grand_total)}</span></div>
      </div>
      <div className="rounded-xl border p-4 text-sm">
        <p className="font-medium">Ship to</p>
        <p>{order.shipping_full_name}</p>
        <p>{order.shipping_line1}</p>
        <p>
          {order.shipping_city}
          {order.shipping_region ? `, ${order.shipping_region}` : ""} {order.shipping_postal_code}
        </p>
      </div>
    </div>
  );
}
