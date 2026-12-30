import { notFound } from "next/navigation";
import { PageIntro } from "@/components/page-states";
import { Badge } from "@/components/ui/badge";
import { requireUser } from "@/lib/auth/session";
import { getCustomerOrder } from "@/lib/admin";
import { formatDateTime, formatMoney } from "@/lib/money";

export const metadata = { title: "Order" };

export default async function CustomerOrderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser("/shop/login");
  const { id } = await params;
  const data = await getCustomerOrder(user.id, id);
  if (!data) notFound();
  const { order, items } = data;

  return (
    <div className="space-y-6">
      <PageIntro
        title={`Order ${order.order_number}`}
        description={`Placed ${formatDateTime(order.created_at)} UTC`}
      />
      <div className="flex flex-wrap gap-2">
        <Badge className="capitalize">{order.status}</Badge>
        <Badge variant="secondary" className="capitalize">
          {order.payment_status}
        </Badge>
      </div>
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
                <td className="px-4 py-3">{item.product_name}</td>
                <td className="px-4 py-3">{item.seller_name}</td>
                <td className="px-4 py-3">{item.quantity}</td>
                <td className="px-4 py-3">{formatMoney(item.line_total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="max-w-sm space-y-1 rounded-xl border p-4 text-sm">
        <div className="flex justify-between">
          <span>Subtotal</span>
          <span>{formatMoney(order.subtotal)}</span>
        </div>
        <div className="flex justify-between">
          <span>Shipping</span>
          <span>{formatMoney(order.shipping_total)}</span>
        </div>
        <div className="flex justify-between">
          <span>Tax</span>
          <span>{formatMoney(order.tax_total)}</span>
        </div>
        <div className="flex justify-between font-semibold">
          <span>Total</span>
          <span>{formatMoney(order.grand_total)}</span>
        </div>
      </div>
      <div className="rounded-xl border p-4 text-sm">
        <p className="font-medium">Shipping to</p>
        <p>{order.shipping_full_name}</p>
        <p>{order.shipping_line1}</p>
        {order.shipping_line2 ? <p>{order.shipping_line2}</p> : null}
        <p>
          {order.shipping_city}
          {order.shipping_region ? `, ${order.shipping_region}` : ""} {order.shipping_postal_code}
        </p>
        <p>{order.shipping_country}</p>
      </div>
    </div>
  );
}
