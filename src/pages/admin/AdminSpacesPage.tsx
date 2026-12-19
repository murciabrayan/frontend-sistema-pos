import { FormEvent, useEffect, useState } from "react";

import { Modal } from "../../components/Modal";
import { api } from "../../lib/api";
import type { ApiListResponse, Space } from "../../types";

const emptySpace = { name: "", description: "" };

export function AdminSpacesPage() {
  const [spaces, setSpaces] = useState<Space[]>([]);
  const [form, setForm] = useState(emptySpace);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [showModal, setShowModal] = useState(false);

  const loadSpaces = async () => {
    const response = await api.get<ApiListResponse<Space>>("/spaces/?page_size=100");
    setSpaces(response.data.results);
  };

  useEffect(() => {
    loadSpaces().catch(() => setMessage("No fue posible cargar espacios."));
  }, []);

  const saveSpace = async (event: FormEvent) => {
    event.preventDefault();
    try {
      if (editingId) {
        await api.patch(`/spaces/${editingId}/`, form);
      } else {
        await api.post("/spaces/", form);
      }
      setForm(emptySpace);
      setEditingId(null);
      setShowModal(false);
      setMessage("Espacio guardado correctamente.");
      await loadSpaces();
    } catch {
      setMessage("No fue posible guardar el espacio.");
    }
  };

  const removeSpace = async (spaceId: number) => {
    await api.delete(`/spaces/${spaceId}/`);
    await loadSpaces();
  };

  return (
    <div className="admin-module-grid">
      <section className="panel-card accent-card">
        <div className="section-heading">
          <h3>Espacios del restaurante</h3>
          <span>Salon, terraza, VIP, barra...</span>
        </div>
        <p className="page-copy">Crea las zonas reales del restaurante antes de acomodar las mesas en el plano.</p>
        <button onClick={() => setShowModal(true)}>Nuevo espacio</button>

        {message ? <div className="info-banner">{message}</div> : null}
      </section>

      <section className="panel-card">
        <div className="section-heading">
          <h3>Espacios del restaurante</h3>
          <span>{spaces.length} configurados</span>
        </div>

        <div className="space-card-grid">
          {spaces.map((space) => (
            <article key={space.id} className="space-card">
              <div>
                <strong>{space.name}</strong>
                <p>{space.description || "Sin descripcion"}</p>
              </div>
              <div className="row-actions">
                <button onClick={() => { setEditingId(space.id); setForm({ name: space.name, description: space.description }); setShowModal(true); }}>
                  Editar
                </button>
                <button className="ghost-button" onClick={() => removeSpace(space.id)}>
                  Eliminar
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {showModal ? (
        <Modal
          title={editingId ? "Editar espacio" : "Nuevo espacio"}
          description="Configura las areas físicas del restaurante."
          onClose={() => {
            setShowModal(false);
            setEditingId(null);
            setForm(emptySpace);
          }}
        >
          <form className="stack-form" onSubmit={saveSpace}>
            <input placeholder="Nombre del espacio" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
            <textarea
              placeholder="Descripcion del espacio"
              value={form.description}
              onChange={(event) => setForm({ ...form, description: event.target.value })}
            />
            <button type="submit">{editingId ? "Actualizar espacio" : "Crear espacio"}</button>
          </form>
        </Modal>
      ) : null}
    </div>
  );
}
