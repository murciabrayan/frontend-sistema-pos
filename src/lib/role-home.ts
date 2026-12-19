import type { UserRole } from "../types";

export const roleHome: Record<UserRole, string> = {
  admin: "/admin/users",
  waiter: "/service",
  cashier: "/cashier",
  kitchen: "/production",
  bar: "/production",
};
