import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { query } from "@/lib/db";
import { hashSessionToken } from "@/lib/auth/password";
import {
  type AppRole,
  canAccessDashboard,
  hasAnyRole,
} from "@/lib/auth/roles";

export const SESSION_COOKIE = "ml_session";

export type SessionUser = {
  id: string;
  email: string | null;
  fullName: string | null;
  accountStatus: string | null;
  roles: string[];
  permissions: string[];
  sellerId: string | null;
  sellerStatus: string | null;
};

export async function getSessionUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) {
    return null;
  }

  const session = await query<{
    user_id: string;
    email: string;
    full_name: string | null;
    account_status: string;
  }>(
    `SELECT s.user_id, u.email, u.full_name, u.account_status
     FROM sessions s
     JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = $1 AND s.expires_at > timezone('utc', now())`,
    [hashSessionToken(token)],
  );

  const row = session.rows[0];
  if (!row) {
    return null;
  }

  const rolesResult = await query<{ name: string }>(
    `SELECT r.name
     FROM user_roles ur
     JOIN roles r ON r.id = ur.role_id
     WHERE ur.user_id = $1`,
    [row.user_id],
  );

  const permissionsResult = await query<{ key: string }>(
    `SELECT DISTINCT p.key
     FROM user_roles ur
     JOIN role_permissions rp ON rp.role_id = ur.role_id
     JOIN permissions p ON p.id = rp.permission_id
     WHERE ur.user_id = $1`,
    [row.user_id],
  );

  const seller = await query<{ id: string; status: string }>(
    "SELECT id, status FROM sellers WHERE user_id = $1",
    [row.user_id],
  );

  return {
    id: row.user_id,
    email: row.email,
    fullName: row.full_name,
    accountStatus: row.account_status,
    roles: rolesResult.rows.map((item) => item.name),
    permissions: permissionsResult.rows.map((item) => item.key),
    sellerId: seller.rows[0]?.id ?? null,
    sellerStatus: seller.rows[0]?.status ?? null,
  };
}

export async function requireUser(redirectTo = "/shop/login") {
  const user = await getSessionUser();
  if (!user) {
    redirect(redirectTo);
  }
  return user;
}

export async function requireRoles(
  allowed: readonly AppRole[],
  redirectTo = "/admin/login",
) {
  const user = await requireUser(redirectTo);
  if (!hasAnyRole(user.roles, allowed)) {
    redirect("/shop");
  }
  return user;
}

export async function requireDashboardUser() {
  const user = await requireUser("/admin/login");
  if (!canAccessDashboard(user.roles)) {
    redirect("/shop");
  }
  if (user.accountStatus && user.accountStatus !== "active") {
    redirect("/admin/login?error=suspended");
  }
  return user;
}

export async function requirePermission(permission: string) {
  const user = await requireDashboardUser();
  if (
    !user.permissions.includes(permission) &&
    !user.roles.includes("super_admin")
  ) {
    redirect("/admin/dashboard");
  }
  return user;
}

export function hasPermission(user: SessionUser, permission: string) {
  return (
    user.roles.includes("super_admin") || user.permissions.includes(permission)
  );
}
