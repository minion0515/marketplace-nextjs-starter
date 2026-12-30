import { PageIntro } from "@/components/page-states";
import { requirePermission } from "@/lib/auth/session";
import { listPayments } from "@/lib/admin";
import { formatDateTime, formatMoney } from "@/lib/money";

export const metadata = { title: "Payments" };

export default async function AdminPaymentsPage() {
  await requirePermission("payments.manage");
  const payments = await listPayments();

  return (
    <div className="space-y-6">
      <PageIntro
        title="Payments"
        description="Demo checkout records paid orders with a provider reference for each transaction."
      />
      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-muted/50">
            <tr>
              <th className="px-4 py-3 font-medium">Order</th>
              <th className="px-4 py-3 font-medium">Provider</th>
              <th className="px-4 py-3 font-medium">Reference</th>
              <th className="px-4 py-3 font-medium">Amount</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Date</th>
            </tr>
          </thead>
          <tbody>
            {payments.map((payment) => (
              <tr key={payment.id} className="border-b last:border-0">
                <td className="px-4 py-3">{payment.order_number}</td>
                <td className="px-4 py-3">{payment.provider}</td>
                <td className="px-4 py-3">{payment.provider_reference}</td>
                <td className="px-4 py-3">{formatMoney(payment.amount)}</td>
                <td className="px-4 py-3 capitalize">{payment.status}</td>
                <td className="px-4 py-3">{formatDateTime(payment.created_at)} UTC</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
