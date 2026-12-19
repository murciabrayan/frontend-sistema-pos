import { NavLink, Outlet } from "react-router-dom";

import { roleHome } from "../lib/role-home";
import { useAuth } from "../modules/auth/AuthContext";
import { navigationByRole } from "../lib/navigation";

export function AppLayout() {
  const { user, logout } = useAuth();
  const navItems = user ? navigationByRole[user.role] : [];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-block">
          <p className="eyebrow">Restaurant OS</p>
          <h1>POS profesional</h1>
          <p className="sidebar-copy">
            Plataforma modular para servicio, produccion, caja, control operativo y configuracion administrativa.
          </p>
        </div>

        <nav className="nav-list">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="profile-card">
          <div>
            <p>{user?.nombre}</p>
            <span>{user?.role}</span>
          </div>
          <NavLink to={user ? roleHome[user.role] : "/dashboard"} className="ghost-link profile-link">
            Ir a mi panel
          </NavLink>
          <button onClick={logout}>Cerrar sesion</button>
        </div>
      </aside>

      <main className="content">
        <header className="topbar">
          <div>
            <p className="eyebrow">Panel activo</p>
            <h2>{user?.role === "admin" ? "Administracion y operacion" : user?.role}</h2>
          </div>
          <div className="topbar-badge">
            <span>Sesion</span>
            <strong>{user?.email}</strong>
          </div>
        </header>
        <Outlet />
      </main>
    </div>
  );
}
