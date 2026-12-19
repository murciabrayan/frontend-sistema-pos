import { FormEvent, useEffect, useState } from "react";

import { Modal } from "../../components/Modal";
import { api } from "../../lib/api";
import type { ApiListResponse, ProductCategory } from "../../types";

const emptyCategory = { name: "", description: "" };

export function AdminCategoriesPage() {
  const [categories, setCategories] = useState<ProductCategory[]>([]);
  const [form, setForm] = useState(emptyCategory);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showModal, setShowModal] = useState(false);

  const loadCategories = async () => {
    const response = await api.get<ApiListResponse<ProductCategory>>("/categories/?page_size=100");
    setCategories(response.data.results);
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (editingId) {
      await api.patch(`/categories/${editingId}/`, form);
    } else {
      await api.post("/categories/", form);
    }
    setEditingId(null);
    setForm(emptyCategory);
    setShowModal(false);
    await loadCategories();
  };

  const removeCategory = async (id: number) => {
    await api.delete(`/categories/${id}/`);
    await loadCategories();
  };

  return (
    <section className="panel-card">
      <div className="section-heading">
        <div>
          <h3>Categorias del menu</h3>
          <p className="page-copy">Organiza entradas, platos fuertes, bebidas, postres y demas grupos del menu.</p>
        </div>
        <button onClick={() => setShowModal(true)}>Nueva categoria</button>
      </div>

      <div className="table-panel">
        <div className="table-panel-head three-cols">
          <span>Categoria</span>
          <span>Descripcion</span>
          <span>Acciones</span>
        </div>
        {categories.map((category) => (
          <div key={category.id} className="table-panel-row three-cols">
            <strong>{category.name}</strong>
            <span>{category.description || "Sin descripcion"}</span>
            <div className="row-actions">
              <button
                onClick={() => {
                  setEditingId(category.id);
                  setForm({ name: category.name, description: category.description });
                  setShowModal(true);
                }}
              >
                Editar
              </button>
              <button className="ghost-button" onClick={() => removeCategory(category.id)}>
                Eliminar
              </button>
            </div>
          </div>
        ))}
      </div>

      {showModal ? (
        <Modal
          title={editingId ? "Editar categoria" : "Crear categoria"}
          description="Define la estructura del menu antes de crear los productos."
          onClose={() => {
            setShowModal(false);
            setEditingId(null);
            setForm(emptyCategory);
          }}
        >
          <form className="stack-form" onSubmit={handleSubmit}>
            <input placeholder="Nombre de categoria" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
            <textarea placeholder="Descripcion" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
            <button type="submit">{editingId ? "Guardar cambios" : "Crear categoria"}</button>
          </form>
        </Modal>
      ) : null}
    </section>
  );
}
