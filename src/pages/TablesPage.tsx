import { useFetch } from "../hooks/useFetch";
import type { ApiListResponse, Table } from "../types";

export function TablesPage() {
  const { data, loading, error } = useFetch<ApiListResponse<Table>>("/tables/");

  if (loading) return <div>Cargando mesas...</div>;
  if (error || !data) return <div>{error}</div>;

  return (
    <section>
      <div className="page-header">
        <div>
          <p className="eyebrow">Salon</p>
          <h2>Mapa operativo de mesas</h2>
        </div>
      </div>

      <div className="card-grid">
        {data.results.map((table) => (
          <article key={table.id} className={`table-card status-${table.status}`}>
            <header>
              <strong>{table.name}</strong>
              <span>{table.space_name}</span>
            </header>
            <p>Estado: {table.status}</p>
            <p>Capacidad: {table.capacity} personas</p>
            <p>Mesero: {table.assigned_waiter_detail?.nombre ?? "Sin asignar"}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
