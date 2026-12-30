import { AdminShell } from "@/components/admin/admin-shell";
import { requireDashboardUser } from "@/lib/auth/session";

export default async function AdminConsoleLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireDashboardUser();
  return <AdminShell user={user}>{children}</AdminShell>;
}
