import { NavLink, Outlet } from "react-router-dom";

const adminLinks = [
  { to: "/admin/users", label: "Usuarios" },
  { to: "/admin/spaces", label: "Espacios" },
  { to: "/admin/layout", label: "Plano de Mesas" },
  { to: "/admin/categories", label: "Categorias" },
  { to: "/admin/products", label: "Productos" },
  { to: "/admin/inventory", label: "Inventario" },
  { to: "/admin/tickets", label: "Tickets" },
];

export function AdminLayout() {
  return (
    <section className="stack-page">
      <div className="page-header">
        <div>
          <p className="eyebrow">Administracion</p>
          <h2>Configuracion del restaurante</h2>
        </div>
        <p className="page-copy">
          Cada modulo esta separado para que la operacion sea clara: personal, espacios, plano, menu e inventario.
        </p>
      </div>

      <div className="subnav-row">
        {adminLinks.map((link) => (
          <NavLink key={link.to} to={link.to} className={({ isActive }) => (isActive ? "subnav-chip active" : "subnav-chip")}>
            {link.label}
          </NavLink>
        ))}
      </div>

      <Outlet />
    </section>
  );
}
