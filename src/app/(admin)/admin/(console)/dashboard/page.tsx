import Link from "next/link";
import { PageIntro } from "@/components/page-states";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireDashboardUser } from "@/lib/auth/session";
import { getDashboardMetrics, listRecentOrders } from "@/lib/admin";
import { formatMoney } from "@/lib/money";

export const metadata = {
  title: "Dashboard",
};

export default async function AdminDashboardPage() {
  const user = await requireDashboardUser();
  const [metrics, orders] = await Promise.all([
    getDashboardMetrics(user),
    listRecentOrders(user),
  ]);

  const cards = [
    { title: "Revenue", value: formatMoney(metrics.revenue), tone: "text-primary" },
    { title: "Orders today", value: String(metrics.ordersToday), tone: "text-secondary" },
    { title: "Open orders", value: String(metrics.pendingOrders), tone: "text-accent" },
    { title: "Low stock", value: String(metrics.lowStock), tone: "text-chart-4" },
  ];

  return (
    <div className="space-y-6">
      <PageIntro
        title="Dashboard"
        description={
          user.roles.includes("seller") && !user.roles.includes("admin")
            ? "Metrics for your products, orders, and sales."
            : "Operational summaries, recent orders, and stock alerts."
        }
      />
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <Card key={card.title}>
            <CardHeader>
              <CardTitle>{card.title}</CardTitle>
            </CardHeader>
            <CardContent className={`font-heading text-3xl ${card.tone}`}>{card.value}</CardContent>
          </Card>
        ))}
      </section>
      <section className="space-y-3">
        <h2 className="font-medium">Recent orders</h2>
        <div className="overflow-x-auto rounded-xl border">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/50">
              <tr>
                <th className="px-4 py-3 font-medium">Order</th>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Total</th>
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
                  <td className="px-4 py-3">{formatMoney(order.grand_total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
