import { useFetch } from "../hooks/useFetch";
import type { ApiListResponse, Sale } from "../types";

export function SalesPage() {
  const { data, loading, error } = useFetch<ApiListResponse<Sale>>("/sales/");

  if (loading) return <div>Cargando ventas...</div>;
  if (error || !data) return <div>{error}</div>;

  return (
    <section>
      <div className="page-header">
        <div>
          <p className="eyebrow">Caja</p>
          <h2>Tickets y ventas</h2>
        </div>
      </div>

      <div className="data-table">
        <div className="data-row data-head">
          <span>Ticket</span>
          <span>Metodo</span>
          <span>Total</span>
          <span>Fecha</span>
        </div>
        {data.results.map((sale) => (
          <div key={sale.id} className="data-row">
            <span>{sale.ticket_number}</span>
            <span>{sale.payment_method}</span>
            <span>$ {sale.total}</span>
            <span>{new Date(sale.paid_at).toLocaleString()}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
