import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { api } from "../lib/api";
import type { ApiListResponse, Order, Sale, Table } from "../types";

export function CashierPage() {
  const [tables, setTables] = useState<Table[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [selectedTable, setSelectedTable] = useState<Table | null>(null);
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [cashReceived, setCashReceived] = useState("");
  const [message, setMessage] = useState("");

  const loadBaseData = async () => {
    const [tablesResponse, salesResponse] = await Promise.all([
      api.get<ApiListResponse<Table>>("/tables/?page_size=100"),
      api.get<ApiListResponse<Sale>>("/sales/?page_size=100"),
    ]);
    setTables(tablesResponse.data.results.filter((table) => ["occupied", "pending_payment"].includes(table.status)));
    setSales(salesResponse.data.results);
  };

  useEffect(() => {
    loadBaseData();
  }, []);

  const selectTable = async (table: Table) => {
    setSelectedTable(table);
    try {
      const response = await api.get<Order>(`/orders/by-table/${table.id}/`);
      setActiveOrder(response.data);
    } catch {
      setActiveOrder(null);
    }
  };

  const chargeTable = async () => {
    if (!activeOrder) return;
    const response = await api.post<Sale>("/sales/", {
      order: activeOrder.id,
      payment_method: paymentMethod,
      cash_received: paymentMethod === "cash" ? Number(cashReceived) : null,
    });
    setMessage(`Venta registrada con ticket ${response.data.ticket_number}.`);
    await loadBaseData();
    setActiveOrder(null);
    setSelectedTable(null);
    setCashReceived("");
  };

  const total = Number(activeOrder?.total ?? 0);
  const received = Number(cashReceived || 0);
  const change = paymentMethod === "cash" && received > 0 ? Math.max(received - total, 0) : 0;

  return (
    <section className="stack-page">
      <div className="page-header">
        <div>
          <p className="eyebrow">Caja</p>
          <h2>Mesas pendientes y cobro</h2>
        </div>
        <p className="page-copy">El cajero toma mesas listas para pago, revisa el detalle y registra la venta.</p>
      </div>

      {message ? <div className="info-banner">{message}</div> : null}

      <div className="service-grid">
        <section className="panel-card">
          <div className="section-heading">
            <h3>Mesas con cuenta activa</h3>
            <span>{tables.length} visibles</span>
          </div>

          <div className="table-selector-grid">
            {tables.length ? (
              tables.map((table) => (
                <button
                  key={table.id}
                  type="button"
                  className={selectedTable?.id === table.id ? "service-table-card active" : "service-table-card"}
                  onClick={() => selectTable(table)}
                >
                  <strong>{table.name}</strong>
                  <span>{table.space_name}</span>
                  <p>{table.status}</p>
                </button>
              ))
            ) : (
              <div className="empty-state-card">
                <h3>Sin mesas activas</h3>
                <p>La caja puede facturar directamente cualquier mesa con pedido abierto.</p>
              </div>
            )}
          </div>
        </section>

        <section className="panel-card">
          <div className="section-heading">
            <div>
              <h3>{selectedTable ? `Cobro de ${selectedTable.name}` : "Selecciona una mesa"}</h3>
              <p className="page-copy">{activeOrder ? `Total a cobrar: $ ${activeOrder.total}` : "Selecciona una mesa para ver el detalle."}</p>
            </div>
          </div>

          {activeOrder ? (
            <div className="stack-page">
              <div className="table-panel">
                <div className="table-panel-head four-cols">
                  <span>Producto</span>
                  <span>Cantidad</span>
                  <span>Nota</span>
                  <span>Subtotal</span>
                </div>
                {activeOrder.items?.map((item) => (
                  <div key={item.id} className="table-panel-row four-cols">
                    <strong>{item.product_name}</strong>
                    <span>{item.quantity}</span>
                    <span>{item.note || "Sin nota"}</span>
                    <span>$ {item.subtotal}</span>
                  </div>
                ))}
              </div>

              <div className="checkout-card">
                <select value={paymentMethod} onChange={(event) => setPaymentMethod(event.target.value)}>
                  <option value="cash">Efectivo</option>
                  <option value="card">Tarjeta</option>
                  <option value="transfer">Transferencia</option>
                </select>
                {paymentMethod === "cash" ? (
                  <>
                    <input placeholder="Recibido" value={cashReceived} onChange={(event) => setCashReceived(event.target.value)} />
                    <div className="change-box">
                      <span>Devuelta</span>
                      <strong>$ {change.toFixed(2)}</strong>
                    </div>
                  </>
                ) : null}
                <button onClick={chargeTable}>Cobrar y generar ticket</button>
              </div>
            </div>
          ) : (
            <div className="empty-state-card">
              <h3>Detalle de cobro</h3>
              <p>Elige una mesa para revisar la cuenta y registrar la venta.</p>
            </div>
          )}
        </section>
      </div>

      <section className="panel-card">
        <div className="section-heading">
          <h3>Tickets recientes</h3>
          <span>{sales.length} ventas</span>
        </div>

        <div className="table-panel">
          <div className="table-panel-head four-cols">
            <span>Ticket</span>
            <span>Metodo</span>
            <span>Total</span>
            <span>Accion</span>
          </div>
          {sales.map((sale) => (
            <div key={sale.id} className="table-panel-row four-cols">
              <strong>{sale.ticket_number}</strong>
              <span>{sale.payment_method}</span>
              <span>$ {sale.total}</span>
              <Link className="ghost-link" to={`/tickets/${sale.id}`}>
                Ver ticket
              </Link>
            </div>
          ))}
        </div>
      </section>
    </section>
  );
}
