import type { UserRole } from "../types";

export const navigationByRole: Record<UserRole, Array<{ to: string; label: string }>> = {
  admin: [
    { to: "/dashboard", label: "Resumen" },
    { to: "/admin/users", label: "Admin" },
    { to: "/service", label: "Servicio" },
    { to: "/cashier", label: "Caja" },
    { to: "/production", label: "Produccion" },
  ],
  waiter: [
    { to: "/dashboard", label: "Resumen" },
    { to: "/service", label: "Mis mesas" },
    { to: "/orders", label: "Pedidos" },
  ],
  cashier: [
    { to: "/dashboard", label: "Resumen" },
    { to: "/cashier", label: "Caja" },
    { to: "/tables", label: "Mesas" },
  ],
  kitchen: [
    { to: "/dashboard", label: "Resumen" },
    { to: "/production", label: "Cocina" },
  ],
  bar: [
    { to: "/dashboard", label: "Resumen" },
    { to: "/production", label: "Barra" },
  ],
};
