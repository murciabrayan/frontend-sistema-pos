import { useParams } from "react-router-dom";

import { useFetch } from "../hooks/useFetch";

export function TicketPage() {
  const { saleId } = useParams();
  const { data, loading, error } = useFetch<any>(`/sales/${saleId}/`);

  if (loading) return <div>Cargando ticket...</div>;
  if (error || !data) return <div>{error}</div>;

  return (
    <section className="ticket-print-shell">
      <article className="ticket-print">
        <p className="eyebrow">Ticket</p>
        <h2>Restaurant POS</h2>
        <p>Ticket: {data.ticket_number}</p>
        <p>Fecha: {new Date(data.paid_at).toLocaleString()}</p>
        <p>Mesa: {data.table_name}</p>
        <p>Mesero: {data.waiter_name}</p>
        <p>Metodo: {data.payment_method}</p>
        {data.cash_received ? <p>Recibido: $ {data.cash_received}</p> : null}
        {data.change_amount ? <p>Devuelta: $ {data.change_amount}</p> : null}
        <div className="ticket-items">
          {data.order_items?.map((item: any, index: number) => (
            <div key={`${item.product}-${index}`} className="ticket-item-row">
              <span>
                {item.quantity} x {item.product}
              </span>
              <strong>$ {item.subtotal}</strong>
            </div>
          ))}
        </div>
        <p>Total: $ {data.total}</p>
        <button onClick={() => window.print()}>Imprimir</button>
      </article>
    </section>
  );
}
