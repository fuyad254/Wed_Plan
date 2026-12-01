export type UserRole = "customer" | "vendor" | "admin";

export const dashboardByRole: Record<UserRole, string> = {
  customer: "/customer-dashboard",
  vendor: "/vendor-dashboard",
  admin: "/admin-dashboard",
};

export function normalizeRole(role?: string | null): UserRole {
  return role === "vendor" || role === "admin" ? role : "customer";
}

export function getDashboardPath(role?: string | null): string {
  return dashboardByRole[normalizeRole(role)];
}
