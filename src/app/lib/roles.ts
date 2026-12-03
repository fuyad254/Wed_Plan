export type UserRole = "customer" | "vendor" | "admin";

export const dashboardByRole: Record<UserRole, string> = {
  customer: "/dashboard/customer",
  vendor: "/dashboard/vendor",
  admin: "/dashboard/admin",
};

export function normalizeRole(role?: string | null): UserRole {
  return role === "vendor" || role === "admin" ? role : "customer";
}

export function getDashboardPath(role?: string | null): string {
  return dashboardByRole[normalizeRole(role)];
}
