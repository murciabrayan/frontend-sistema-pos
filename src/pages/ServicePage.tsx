import { FormEvent, useEffect, useMemo, useState } from "react";

import { Modal } from "../components/Modal";
import { api } from "../lib/api";
import type { ApiListResponse, MenuProduct, Order, OrderItem, Space, Table } from "../types";

export function ServicePage() {
  const [spaces, setSpaces] = useState<Space[]>([]);
  const [tables, setTables] = useState<Table[]>([]);
  const [products, setProducts] = useState<MenuProduct[]>([]);
  const [selectedSpaceId, setSelectedSpaceId] = useState<number | null>(null);
  const [selectedTable, setSelectedTable] = useState<Table | null>(null);
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);
  const [selectedProductId, setSelectedProductId] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [note, setNote] = useState("");
  const [filter, setFilter] = useState("");
  const [message, setMessage] = useState("");
  const [showOrderModal, setShowOrderModal] = useState(false);

  const visibleTables = useMemo(
    () => tables.filter((table) => table.space === selectedSpaceId),
    [tables, selectedSpaceId],
  );

  const visibleProducts = useMemo(() => {
    const normalized = filter.trim().toLowerCase();
    if (!normalized) return products;
    return products.filter((product) => product.name.toLowerCase().includes(normalized));
  }, [products, filter]);

  const loadBaseData = async () => {
    const [spacesResponse, tablesResponse, productsResponse] = await Promise.all([
      api.get<ApiListResponse<Space>>("/spaces/?page_size=100"),
      api.get<ApiListResponse<Table>>("/tables/?page_size=200"),
      api.get<ApiListResponse<MenuProduct>>("/products/?is_active=true&page_size=200"),
    ]);
    setSpaces(spacesResponse.data.results);
    setTables(tablesResponse.data.results);
    setProducts(productsResponse.data.results);
    if (!selectedSpaceId && spacesResponse.data.results.length) {
      setSelectedSpaceId(spacesResponse.data.results[0].id);
    }
  };

  const loadOrderByTable = async (tableId: number) => {
    try {
      const response = await api.get<Order>(`/orders/by-table/${tableId}/`);
      setActiveOrder(response.data);
    } catch {
      setActiveOrder(null);
    }
  };

  useEffect(() => {
    loadBaseData().catch(() => setMessage("No fue posible cargar el plano de servicio."));
  }, []);

  const handleTableClick = async (table: Table) => {
    setSelectedTable(table);
    if (table.status === "available") {
      await api.post("/orders/open-table/", { table_id: table.id });
      await loadBaseData();
    }
    await loadOrderByTable(table.id);
    setShowOrderModal(true);
  };

  const addItem = async (event: FormEvent) => {
    event.preventDefault();
    if (!activeOrder) return;
    await api.post("/order-items/", {
      order: activeOrder.id,
      product: Number(selectedProductId),
      quantity: Number(quantity),
      note,
    });
    await loadOrderByTable(activeOrder.table);
    setSelectedProductId("");
    setQuantity("1");
    setNote("");
    setFilter("");
  };

  const sendItem = async (item: OrderItem) => {
    await api.post("/order-items/send-to-station/", { order_item_id: item.id });
    await loadOrderByTable(item.order);
  };

  const closeEmptyTable = async () => {
    if (!activeOrder) return;
    await api.post("/orders/close-empty/", { order_id: activeOrder.id });
    await loadBaseData();
    setShowOrderModal(false);
    setSelectedTable(null);
    setActiveOrder(null);
    setMessage("Mesa liberada nuevamente.");
  };

  return (
    <section className="stack-page">
      <div className="page-header">
        <div>
          <p className="eyebrow">Servicio</p>
          <h2>Plano operativo de mesas</h2>
        </div>
        <p className="page-copy">Selecciona un espacio, haz clic en una mesa y registra el pedido directamente desde el mapa.</p>
      </div>

      {message ? <div className="info-banner">{message}</div> : null}

      <section className="panel-card">
        <div className="section-heading">
          <div>
            <h3>Espacios de atencion</h3>
            <p className="page-copy">Cambia entre salon, terraza, VIP o cualquier area configurada.</p>
          </div>
          <select className="compact-select" value={selectedSpaceId ?? ""} onChange={(event) => setSelectedSpaceId(Number(event.target.value))}>
            <option value="">Selecciona espacio</option>
            {spaces.map((space) => (
              <option key={space.id} value={space.id}>
                {space.name}
              </option>
            ))}
          </select>
        </div>

        <div className="service-floor-canvas">
          <div className="floor-grid-overlay" />
          {visibleTables.map((table) => (
            <button
              key={table.id}
              type="button"
              className={`floor-table table-${table.status} service-floor-table`}
              style={{ left: `${Number(table.pos_x)}px`, top: `${Number(table.pos_y)}px` }}
              onClick={() => handleTableClick(table)}
            >
              <strong>{table.name}</strong>
              <span>{table.status}</span>
            </button>
          ))}
        </div>
      </section>

      {showOrderModal && selectedTable ? (
        <Modal
          title={`Pedido de ${selectedTable.name}`}
          description={`${selectedTable.space_name} | Estado ${selectedTable.status}`}
          onClose={() => {
            setShowOrderModal(false);
            setSelectedTable(null);
            setActiveOrder(null);
          }}
        >
          {activeOrder ? (
            <div className="stack-page">
              <div className="order-modal-toolbar">
                <div>
                  <h3>Pedido activo</h3>
                  <p className="page-copy">
                    Abierta por servicio. Total actual: $ {activeOrder.total}
                  </p>
                </div>
                {activeOrder.items?.length ? <span className="pill neutral">Mesa con consumo</span> : <span className="pill neutral">Sin consumo aun</span>}
              </div>

              <div className="order-entry-card">
                <div className="order-entry-head">
                  <h4>Agregar producto</h4>
                </div>
                <form className="stack-form" onSubmit={addItem}>
                  <input placeholder="Buscar producto" value={filter} onChange={(event) => setFilter(event.target.value)} />
                  <div className="product-quick-grid">
                    {visibleProducts.slice(0, 12).map((product) => (
                      <button
                        key={product.id}
                        type="button"
                        className={selectedProductId === String(product.id) ? "quick-product-card active" : "quick-product-card"}
                        onClick={() => setSelectedProductId(String(product.id))}
                      >
                        <strong>{product.name}</strong>
                        <span>$ {product.price}</span>
                      </button>
                    ))}
                  </div>
                  <div className="order-form-grid">
                    <input placeholder="Cantidad" value={quantity} onChange={(event) => setQuantity(event.target.value)} />
                    <textarea placeholder="Observacion" value={note} onChange={(event) => setNote(event.target.value)} />
                  </div>
                  <button type="submit" disabled={!selectedProductId}>
                    Agregar al pedido
                  </button>
                </form>
              </div>

              <div className="table-panel">
                <div className="table-panel-head five-cols">
                  <span>Producto</span>
                  <span>Cantidad</span>
                  <span>Nota</span>
                  <span>Estado</span>
                  <span>Acciones</span>
                </div>
                {activeOrder.items?.map((item) => (
                  <div key={item.id} className="table-panel-row five-cols">
                    <strong>{item.product_name}</strong>
                    <span>{item.quantity}</span>
                    <span>{item.note || "Sin nota"}</span>
                    <span>{item.status}</span>
                    <div className="row-actions">
                      {["pending", "sent"].includes(item.status) ? (
                        <button onClick={() => sendItem(item)}>{item.status === "pending" ? "Enviar" : "Reenviar"}</button>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>

              {!activeOrder.items?.length ? (
                <div className="row-actions">
                  <button className="ghost-button" onClick={closeEmptyTable}>
                    Volver mesa disponible
                  </button>
                </div>
              ) : null}
            </div>
          ) : (
            <div className="empty-state-card">
              <h3>Cargando apertura de mesa</h3>
              <p>Si la mesa estaba disponible, ya se abrió automáticamente al tocarla.</p>
            </div>
          )}
        </Modal>
      ) : null}
    </section>
  );
}
