import { StatCard } from "../components/StatCard";
import { useFetch } from "../hooks/useFetch";
import { useAuth } from "../modules/auth/AuthContext";

interface DashboardData {
  tables: { total: number; occupied: number; available: number; pending_payment: number };
  orders: { total: number; open: number; in_progress: number; ready: number };
  sales: { today_total: number; today_count: number };
  inventory: { low_stock: number };
  production: { pending: number; preparing: number; ready: number };
}

export function DashboardPage() {
  const { data, loading, error } = useFetch<DashboardData>("/dashboard/");
  const { user } = useAuth();

  if (loading) return <div>Cargando dashboard...</div>;
  if (error || !data) return <div>{error}</div>;

  return (
    <section>
      <div className="page-header">
        <div>
          <p className="eyebrow">Resumen</p>
          <h2>Operacion del restaurante</h2>
        </div>
        <p className="page-copy">Perfil activo: {user?.role}. El panel y la navegacion cambian segun el tipo de usuario.</p>
      </div>

      <div className="stats-grid">
        <StatCard label="Mesas ocupadas" value={data.tables.occupied} accent="#b54a2f" />
        <StatCard label="Mesas disponibles" value={data.tables.available} accent="#2f7d4c" />
        <StatCard label="Pedidos abiertos" value={data.orders.open} accent="#1f5fa6" />
        <StatCard label="Ventas del dia" value={`$ ${data.sales.today_total}`} accent="#7f4ab5" />
        <StatCard label="Tickets pendientes" value={data.production.pending} />
        <StatCard label="Stock bajo" value={data.inventory.low_stock} />
      </div>
    </section>
  );
}
