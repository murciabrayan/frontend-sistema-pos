import { PointerEvent as ReactPointerEvent, useEffect, useMemo, useRef, useState } from "react";

import { api } from "../../lib/api";
import type { ApiListResponse, Space, Table } from "../../types";

type DragState = {
  tableId: number;
  offsetX: number;
  offsetY: number;
};

const emptyTable = {
  name: "",
  status: "available",
};

export function AdminFloorPage() {
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const tablesRef = useRef<Table[]>([]);
  const [spaces, setSpaces] = useState<Space[]>([]);
  const [tables, setTables] = useState<Table[]>([]);
  const [selectedSpaceId, setSelectedSpaceId] = useState<number | null>(null);
  const [tableForm, setTableForm] = useState(emptyTable);
  const [dragState, setDragState] = useState<DragState | null>(null);
  const [message, setMessage] = useState("");

  const selectedSpace = spaces.find((space) => space.id === selectedSpaceId) ?? null;
  const visibleTables = useMemo(
    () => tables.filter((table) => table.space === selectedSpaceId),
    [tables, selectedSpaceId],
  );

  useEffect(() => {
    tablesRef.current = tables;
  }, [tables]);

  const loadData = async () => {
    const [spacesResponse, tablesResponse] = await Promise.all([
      api.get<ApiListResponse<Space>>("/spaces/?page_size=100"),
      api.get<ApiListResponse<Table>>("/tables/?page_size=200"),
    ]);

    setSpaces(spacesResponse.data.results);
    setTables(tablesResponse.data.results);

    if (!selectedSpaceId && spacesResponse.data.results.length) {
      setSelectedSpaceId(spacesResponse.data.results[0].id);
    }
  };

  useEffect(() => {
    loadData().catch(() => setMessage("No fue posible cargar el plano."));
  }, []);

  useEffect(() => {
    const handleMove = async (event: PointerEvent) => {
      if (!dragState) return;
      const canvasRect = canvasRef.current?.getBoundingClientRect();
      if (!canvasRect) return;
      setTables((current) =>
        current.map((table) =>
          table.id === dragState.tableId
            ? {
                ...table,
                pos_x: Number(
                  Math.max(12, Math.min(canvasRect.width - 124, event.clientX - canvasRect.left - dragState.offsetX)).toFixed(2),
                ),
                pos_y: Number(
                  Math.max(12, Math.min(canvasRect.height - 88, event.clientY - canvasRect.top - dragState.offsetY)).toFixed(2),
                ),
              }
            : table,
        ),
      );
    };

    const handleUp = async () => {
      if (!dragState) return;
      const movedTable = tables.find((table) => table.id === dragState.tableId);
      setDragState(null);
      const latestMovedTable = tablesRef.current.find((table) => table.id === dragState.tableId) ?? movedTable;
      if (!latestMovedTable) return;
      try {
        await api.patch(`/tables/${latestMovedTable.id}/`, {
          pos_x: Number(Number(latestMovedTable.pos_x).toFixed(2)),
          pos_y: Number(Number(latestMovedTable.pos_y).toFixed(2)),
        });
        await loadData();
        setMessage("Posicion de mesa actualizada.");
      } catch {
        setMessage("No fue posible guardar la nueva posicion.");
      }
    };

    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
    };
  }, [dragState, tables]);

  const createTable = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!selectedSpaceId) return;
    await Promise.all(
      tablesRef.current
        .filter((table) => table.space === selectedSpaceId)
        .map((table) =>
          api.patch(`/tables/${table.id}/`, {
            pos_x: Number(Number(table.pos_x).toFixed(2)),
            pos_y: Number(Number(table.pos_y).toFixed(2)),
          }),
        ),
    );
    await api.post("/tables/", {
      name: tableForm.name,
      space: selectedSpaceId,
      pos_x: 32,
      pos_y: 32,
      capacity: 4,
      status: tableForm.status,
    });
    setTableForm(emptyTable);
    await loadData();
  };

  const startDrag = (event: ReactPointerEvent, table: Table) => {
    const rect = (event.currentTarget as HTMLButtonElement).getBoundingClientRect();
    setDragState({
      tableId: table.id,
      offsetX: event.clientX - rect.left,
      offsetY: event.clientY - rect.top,
    });
  };

  const removeTable = async (tableId: number) => {
    await api.delete(`/tables/${tableId}/`);
    await loadData();
  };

  return (
    <div className="admin-floor-grid">
      <section className="panel-card accent-card">
        <div className="section-heading">
          <h3>Editor del plano</h3>
          <span>Mueve mesas libremente dentro del espacio</span>
        </div>

        <select value={selectedSpaceId ?? ""} onChange={(event) => setSelectedSpaceId(Number(event.target.value))}>
          <option value="">Selecciona un espacio</option>
          {spaces.map((space) => (
            <option key={space.id} value={space.id}>
              {space.name}
            </option>
          ))}
        </select>

        <form className="stack-form" onSubmit={createTable}>
          <input placeholder="Nombre de mesa" value={tableForm.name} onChange={(event) => setTableForm({ ...tableForm, name: event.target.value })} />
          <select value={tableForm.status} onChange={(event) => setTableForm({ ...tableForm, status: event.target.value })}>
            <option value="available">Disponible</option>
            <option value="out_of_service">Fuera de servicio</option>
          </select>
          <button type="submit" disabled={!selectedSpaceId}>
            Crear mesa en el plano
          </button>
        </form>

        {message ? <div className="info-banner">{message}</div> : null}
      </section>

      <section className="panel-card">
        <div className="section-heading">
          <div>
            <h3>{selectedSpace?.name ?? "Plano del espacio"}</h3>
            <p className="page-copy">{selectedSpace?.description || "Selecciona un espacio para organizar las mesas."}</p>
          </div>
          <span>{visibleTables.length} mesas</span>
        </div>

        <div className="floor-canvas" ref={canvasRef}>
          <div className="floor-grid-overlay" />
          {visibleTables.map((table) => (
            <button
              key={table.id}
              className={`floor-table table-${table.status}`}
              style={{ left: `${Number(table.pos_x)}px`, top: `${Number(table.pos_y)}px` }}
              onPointerDown={(event) => startDrag(event, table)}
              type="button"
            >
              <strong>{table.name}</strong>
              <span>{table.status}</span>
            </button>
          ))}
        </div>

        <div className="table-panel">
          <div className="table-panel-head four-cols">
            <span>Mesa</span>
            <span>Estado</span>
            <span>Posicion</span>
            <span>Accion</span>
          </div>
          {visibleTables.map((table) => (
            <div key={table.id} className="table-panel-row four-cols">
              <strong>{table.name}</strong>
              <span>{table.status}</span>
              <span>
                {Math.round(Number(table.pos_x))}, {Math.round(Number(table.pos_y))}
              </span>
              <div className="row-actions">
                <button className="ghost-button" onClick={() => removeTable(table.id)}>
                  Eliminar
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
