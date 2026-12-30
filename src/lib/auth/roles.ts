export const APP_ROLES = [
  "super_admin",
  "admin",
  "manager",
  "seller",
  "customer",
] as const;

export type AppRole = (typeof APP_ROLES)[number];

export const DASHBOARD_ROLES: AppRole[] = [
  "super_admin",
  "admin",
  "manager",
  "seller",
];

export const STAFF_ROLES: AppRole[] = ["super_admin", "admin", "manager"];

export function isAppRole(value: string): value is AppRole {
  return APP_ROLES.includes(value as AppRole);
}

export function hasAnyRole(userRoles: string[], allowed: readonly AppRole[]) {
  return allowed.some((role) => userRoles.includes(role));
}

export function canAccessDashboard(userRoles: string[]) {
  return hasAnyRole(userRoles, DASHBOARD_ROLES);
}

export function isStaff(userRoles: string[]) {
  return hasAnyRole(userRoles, STAFF_ROLES);
}
