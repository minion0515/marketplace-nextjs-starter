import { redirect } from "next/navigation";
import { AnalyticsCharts } from "@/components/admin/analytics-charts";
import { PageIntro } from "@/components/page-states";
import { requireDashboardUser } from "@/lib/auth/session";
import { getAnalytics } from "@/lib/admin";

export const metadata = { title: "Order analytics" };

export default async function AdminOrderAnalyticsPage() {
  const user = await requireDashboardUser();
  const allowed =
    user.roles.includes("super_admin") ||
    user.permissions.includes("analytics.global") ||
    user.permissions.includes("analytics.seller");

  if (!allowed) {
    redirect("/admin/dashboard");
  }

  const [daily, monthly] = await Promise.all([
    getAnalytics(user, "day"),
    getAnalytics(user, "month"),
  ]);

  return (
    <div className="space-y-6">
      <PageIntro
        title="Order analytics"
        description="Daily and monthly order counts and revenue. This page is reporting only."
      />
      <AnalyticsCharts daily={daily} monthly={monthly} />
    </div>
  );
}
