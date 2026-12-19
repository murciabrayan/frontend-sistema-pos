import { api } from "../lib/api";
import { useFetch } from "../hooks/useFetch";
import type { ApiListResponse, ProductionTicket } from "../types";

export function ProductionPage() {
  const { data, loading, error } = useFetch<ApiListResponse<ProductionTicket>>("/production-tickets/?page_size=100");

  const updateStatus = async (ticket: ProductionTicket, status: string) => {
    await api.patch(`/production-tickets/${ticket.id}/`, { status });
    window.location.reload();
  };

  if (loading) return <div>Cargando produccion...</div>;
  if (error || !data) return <div>{error}</div>;

  return (
    <section className="stack-page">
      <div className="page-header">
        <div>
          <p className="eyebrow">Produccion</p>
          <h2>Ordenes de cocina y barra</h2>
        </div>
      </div>

      <div className="card-grid">
        {data.results.map((ticket) => (
          <article key={ticket.id} className="ticket-card">
            <strong>{ticket.product_name}</strong>
            <span>Mesa {ticket.table_name}</span>
            <p>Estacion: {ticket.station}</p>
            <p>Estado: {ticket.status}</p>
            <div className="action-row">
              <button onClick={() => updateStatus(ticket, "preparing")}>En preparacion</button>
              <button onClick={() => updateStatus(ticket, "ready")}>Lista</button>
              <button onClick={() => updateStatus(ticket, "delivered")}>Entregada</button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
