import { useFetch } from "../hooks/useFetch";
import type { ApiListResponse, ProductionTicket } from "../types";

export function KitchenPage() {
  const { data, loading, error } = useFetch<ApiListResponse<ProductionTicket>>("/production-tickets/");

  if (loading) return <div>Cargando ordenes internas...</div>;
  if (error || !data) return <div>{error}</div>;

  return (
    <section>
      <div className="page-header">
        <div>
          <p className="eyebrow">Produccion</p>
          <h2>Cocina y barra</h2>
        </div>
      </div>

      <div className="card-grid">
        {data.results.map((ticket) => (
          <article key={ticket.id} className="ticket-card">
            <strong>{ticket.product_name}</strong>
            <span>Mesa {ticket.table_name}</span>
            <p>Estacion: {ticket.station}</p>
            <p>Estado: {ticket.status}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
