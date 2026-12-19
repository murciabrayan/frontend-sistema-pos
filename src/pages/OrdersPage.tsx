import { useFetch } from "../hooks/useFetch";
import type { ApiListResponse, Order } from "../types";

export function OrdersPage() {
  const { data, loading, error } = useFetch<ApiListResponse<Order>>("/orders/");

  if (loading) return <div>Cargando pedidos...</div>;
  if (error || !data) return <div>{error}</div>;

  return (
    <section>
      <div className="page-header">
        <div>
          <p className="eyebrow">Servicio</p>
          <h2>Pedidos activos</h2>
        </div>
      </div>

      <div className="data-table">
        <div className="data-row data-head">
          <span>Mesa</span>
          <span>Mesero</span>
          <span>Estado</span>
          <span>Total</span>
        </div>
        {data.results.map((order) => (
          <div key={order.id} className="data-row">
            <span>{order.table_name}</span>
            <span>{order.waiter_name}</span>
            <span>{order.status}</span>
            <span>$ {order.total}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
