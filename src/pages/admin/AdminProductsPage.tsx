import { FormEvent, useEffect, useState } from "react";

import { Modal } from "../../components/Modal";
import { api } from "../../lib/api";
import type { ApiListResponse, MenuProduct, ProductCategory } from "../../types";

const emptyProduct = {
  name: "",
  sku: "",
  description: "",
  price: "",
  category: "",
  product_type: "food",
  station: "kitchen",
  track_inventory: true,
  stock: "0",
  minimum_stock: "0",
  unit: "unidad",
};

export function AdminProductsPage() {
  const [products, setProducts] = useState<MenuProduct[]>([]);
  const [categories, setCategories] = useState<ProductCategory[]>([]);
  const [form, setForm] = useState(emptyProduct);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showModal, setShowModal] = useState(false);

  const loadData = async () => {
    const [productsResponse, categoriesResponse] = await Promise.all([
      api.get<ApiListResponse<MenuProduct>>("/products/?page_size=100"),
      api.get<ApiListResponse<ProductCategory>>("/categories/?page_size=100"),
    ]);
    setProducts(productsResponse.data.results);
    setCategories(categoriesResponse.data.results);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const payload = {
      ...form,
      category: Number(form.category),
      price: Number(form.price),
      stock: Number(form.stock),
      minimum_stock: Number(form.minimum_stock),
      is_active: true,
    };
    if (editingId) {
      await api.patch(`/products/${editingId}/`, payload);
    } else {
      await api.post("/products/", payload);
    }
    setEditingId(null);
    setForm(emptyProduct);
    setShowModal(false);
    await loadData();
  };

  return (
    <section className="panel-card">
      <div className="section-heading">
        <div>
          <h3>Productos del menu</h3>
          <p className="page-copy">Aqui registras lo que se vende y defines si va a cocina, barra o salida directa.</p>
        </div>
        <button onClick={() => setShowModal(true)}>Nuevo producto</button>
      </div>

      <div className="product-grid">
        {products.map((product) => (
          <article key={product.id} className="catalog-card">
            <span className="pill neutral">{product.category_name}</span>
            <h4>{product.name}</h4>
            <p>{product.description || "Sin descripcion"}</p>
            <p>
              {product.station} | {product.product_type}
            </p>
            <p>
              Inventario: {product.track_inventory ? `Si | ${product.stock} ${product.unit}` : "No"}
            </p>
            <strong>$ {product.price}</strong>
            <div className="row-actions">
              <button
                onClick={() => {
                  setEditingId(product.id);
                  setForm({
                    name: product.name,
                    sku: product.sku,
                    description: product.description ?? "",
                    price: product.price,
                    category: String(product.category),
                    product_type: product.product_type,
                    station: product.station,
                    track_inventory: product.track_inventory,
                    stock: product.stock,
                    minimum_stock: product.minimum_stock,
                    unit: product.unit,
                  });
                  setShowModal(true);
                }}
              >
                Editar
              </button>
            </div>
          </article>
        ))}
      </div>

      {showModal ? (
        <Modal
          title={editingId ? "Editar producto" : "Crear producto"}
          description="Registra productos vendibles del restaurante."
          onClose={() => {
            setShowModal(false);
            setEditingId(null);
            setForm(emptyProduct);
          }}
        >
          <form className="stack-form" onSubmit={handleSubmit}>
            <input placeholder="Nombre del producto" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
            <input placeholder="SKU" value={form.sku} onChange={(event) => setForm({ ...form, sku: event.target.value })} />
            <textarea placeholder="Descripcion" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
            <input placeholder="Precio" value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} />
            <select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>
              <option value="">Categoria</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
            <select value={form.product_type} onChange={(event) => setForm({ ...form, product_type: event.target.value })}>
              <option value="food">Comida</option>
              <option value="drink">Bebida</option>
              <option value="addon">Adicional</option>
              <option value="combo">Combo</option>
            </select>
            <select value={form.station} onChange={(event) => setForm({ ...form, station: event.target.value })}>
              <option value="kitchen">Cocina</option>
              <option value="bar">Barra</option>
              <option value="direct">Caja / Directo</option>
            </select>
            <label className="switch-row">
              <input type="checkbox" checked={form.track_inventory} onChange={(event) => setForm({ ...form, track_inventory: event.target.checked })} />
              Controlar inventario directo sobre este producto
            </label>
            {form.track_inventory ? (
              <>
                <input placeholder="Stock inicial" value={form.stock} onChange={(event) => setForm({ ...form, stock: event.target.value })} />
                <input placeholder="Stock minimo" value={form.minimum_stock} onChange={(event) => setForm({ ...form, minimum_stock: event.target.value })} />
                <input placeholder="Unidad" value={form.unit} onChange={(event) => setForm({ ...form, unit: event.target.value })} />
              </>
            ) : null}
            <button type="submit">{editingId ? "Guardar cambios" : "Crear producto"}</button>
          </form>
        </Modal>
      ) : null}
    </section>
  );
}
