import { FormEvent, useEffect, useState } from "react";

import { Modal } from "../../components/Modal";
import { api } from "../../lib/api";
import type { ApiListResponse, InventoryItem, InventoryMovement, MenuProduct, RecipeItem } from "../../types";

export function AdminInventoryPage() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [movements, setMovements] = useState<InventoryMovement[]>([]);
  const [products, setProducts] = useState<MenuProduct[]>([]);
  const [recipes, setRecipes] = useState<RecipeItem[]>([]);
  const [itemForm, setItemForm] = useState({
    name: "",
    sku: "",
    stock: "0",
    minimum_stock: "0",
    unit: "unidad",
  });
  const [movementForm, setMovementForm] = useState({
    target_type: "product",
    menu_product: "",
    inventory_item: "",
    movement_type: "in",
    quantity: "",
    note: "",
  });
  const [recipeForm, setRecipeForm] = useState({
    menu_product: "",
    inventory_item: "",
    quantity_required: "",
  });
  const [showItemModal, setShowItemModal] = useState(false);
  const [showMovementModal, setShowMovementModal] = useState(false);
  const [showRecipeModal, setShowRecipeModal] = useState(false);

  const loadData = async () => {
    const [itemsResponse, movementsResponse, productsResponse, recipesResponse] = await Promise.all([
      api.get<ApiListResponse<InventoryItem>>("/inventory-items/?page_size=100"),
      api.get<ApiListResponse<InventoryMovement>>("/inventory-movements/?page_size=100"),
      api.get<ApiListResponse<MenuProduct>>("/products/?page_size=100"),
      api.get<ApiListResponse<RecipeItem>>("/recipe-items/?page_size=100"),
    ]);
    setItems(itemsResponse.data.results);
    setMovements(movementsResponse.data.results);
    setProducts(productsResponse.data.results);
    setRecipes(recipesResponse.data.results);
  };

  useEffect(() => {
    loadData();
  }, []);

  const saveItem = async (event: FormEvent) => {
    event.preventDefault();
    await api.post("/inventory-items/", {
      ...itemForm,
      stock: Number(itemForm.stock),
      minimum_stock: Number(itemForm.minimum_stock),
      is_active: true,
    });
    setItemForm({ name: "", sku: "", stock: "0", minimum_stock: "0", unit: "unidad" });
    setShowItemModal(false);
    await loadData();
  };

  const saveMovement = async (event: FormEvent) => {
    event.preventDefault();
    await api.post("/inventory-movements/", {
      inventory_item: movementForm.target_type === "component" ? Number(movementForm.inventory_item) : null,
      menu_product: movementForm.target_type === "product" ? Number(movementForm.menu_product) : null,
      quantity: Number(movementForm.quantity),
      movement_type: movementForm.movement_type,
      note: movementForm.note,
    });
    setMovementForm({ target_type: "product", menu_product: "", inventory_item: "", movement_type: "in", quantity: "", note: "" });
    setShowMovementModal(false);
    await loadData();
  };

  const saveRecipe = async (event: FormEvent) => {
    event.preventDefault();
    await api.post("/recipe-items/", {
      menu_product: Number(recipeForm.menu_product),
      inventory_item: Number(recipeForm.inventory_item),
      quantity_required: Number(recipeForm.quantity_required),
    });
    setRecipeForm({ menu_product: "", inventory_item: "", quantity_required: "" });
    setShowRecipeModal(false);
    await loadData();
  };

  return (
    <div className="stack-page">
      <section className="panel-card">
        <div className="section-heading">
          <div>
            <h3>Inventario</h3>
            <p className="page-copy">Gestiona items de inventario, movimientos de stock y recetas de consumo sin sobrecargar la pantalla.</p>
          </div>
          <div className="row-actions">
            <button onClick={() => setShowItemModal(true)}>Nuevo item</button>
            <button onClick={() => setShowMovementModal(true)}>Movimiento</button>
            <button onClick={() => setShowRecipeModal(true)}>Relacionar receta</button>
          </div>
        </div>
      </section>

      <section className="panel-card">
        <div className="section-heading">
          <div>
            <h3>Como funciona este modulo</h3>
            <p className="page-copy">
              `Productos` es lo que vendes en el menu. `Inventario` es lo que controlas en stock. Una `receta` conecta ambos para descontar existencias al facturar.
              Tambien puedes controlar inventario directo sobre el mismo producto del menu si no quieres manejar componentes aparte.
            </p>
          </div>
          <span>Menu + stock</span>
        </div>

        <div className="concept-grid">
          <article className="concept-card">
            <strong>1. Producto de venta</strong>
            <p>Ejemplo: Hamburguesa, Limonada, Cerveza.</p>
          </article>
          <article className="concept-card">
            <strong>2. Item de inventario</strong>
            <p>Ejemplo: Pan, Carne, Queso, Limones, Gaseosa en lata o Botella.</p>
          </article>
          <article className="concept-card">
            <strong>3. Movimiento</strong>
            <p>Puedes registrar entrada o salida sobre un producto del menu o sobre un componente del inventario.</p>
          </article>
        </div>

        <div className="two-column-list">
          <div className="table-panel">
            <div className="table-panel-head four-cols">
              <span>Producto/Menu</span>
              <span>Stock</span>
              <span>Minimo</span>
              <span>Unidad</span>
            </div>
            {products
              .filter((product) => product.track_inventory)
              .map((product) => (
                <div key={`product-${product.id}`} className="table-panel-row four-cols">
                  <strong>{product.name}</strong>
                  <span>{product.stock}</span>
                  <span>{product.minimum_stock}</span>
                  <span>{product.unit}</span>
                </div>
              ))}
          </div>

          <div className="table-panel">
            <div className="table-panel-head four-cols">
              <span>Componente</span>
              <span>Stock</span>
              <span>Minimo</span>
              <span>Unidad</span>
            </div>
            {items.map((item) => (
              <div key={item.id} className="table-panel-row four-cols">
                <strong>{item.name}</strong>
                <span>{item.stock}</span>
                <span>{item.minimum_stock}</span>
                <span>{item.unit}</span>
              </div>
            ))}
          </div>

          <div className="table-panel">
            <div className="table-panel-head three-cols">
              <span>Producto</span>
              <span>Item inventario</span>
              <span>Cantidad</span>
            </div>
            {recipes.map((recipe) => (
              <div key={recipe.id} className="table-panel-row three-cols">
                <strong>{recipe.menu_product_name}</strong>
                <span>{recipe.inventory_item_name}</span>
                <span>{recipe.quantity_required}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="panel-card">
        <div className="section-heading">
          <h3>Historial de movimientos</h3>
          <span>{movements.length} registros</span>
        </div>
          <div className="table-panel">
            <div className="table-panel-head four-cols">
            <span>Tipo</span>
            <span>Origen</span>
            <span>Cantidad</span>
            <span>Nota</span>
          </div>
          {movements.map((movement) => (
            <div key={movement.id} className="table-panel-row four-cols">
              <strong>{movement.movement_type}</strong>
              <span>{movement.menu_product_name ?? movement.inventory_item_name ?? "-"}</span>
              <span>{movement.quantity}</span>
              <span>{movement.note || "Sin nota"}</span>
            </div>
          ))}
        </div>
      </section>

      {showItemModal ? (
        <Modal
          title="Nuevo item de inventario"
          description="Crea algo que exista en stock. Si quieres controlar un producto final, puedes crear un item con el mismo nombre del producto del menu."
          onClose={() => setShowItemModal(false)}
        >
          <form className="stack-form" onSubmit={saveItem}>
            <input placeholder="Nombre del item inventariable" value={itemForm.name} onChange={(event) => setItemForm({ ...itemForm, name: event.target.value })} />
            <input placeholder="SKU" value={itemForm.sku} onChange={(event) => setItemForm({ ...itemForm, sku: event.target.value })} />
            <input placeholder="Stock actual" value={itemForm.stock} onChange={(event) => setItemForm({ ...itemForm, stock: event.target.value })} />
            <input placeholder="Stock minimo" value={itemForm.minimum_stock} onChange={(event) => setItemForm({ ...itemForm, minimum_stock: event.target.value })} />
            <input placeholder="Unidad" value={itemForm.unit} onChange={(event) => setItemForm({ ...itemForm, unit: event.target.value })} />
            <button type="submit">Guardar item</button>
          </form>
        </Modal>
      ) : null}

      {showMovementModal ? (
        <Modal title="Movimiento de inventario" description="Registra entradas, salidas o ajustes." onClose={() => setShowMovementModal(false)}>
          <form className="stack-form" onSubmit={saveMovement}>
            <select value={movementForm.target_type} onChange={(event) => setMovementForm({ ...movementForm, target_type: event.target.value, menu_product: "", inventory_item: "" })}>
              <option value="product">Producto del menu</option>
              <option value="component">Componente / item inventario</option>
            </select>
            {movementForm.target_type === "product" ? (
              <select value={movementForm.menu_product} onChange={(event) => setMovementForm({ ...movementForm, menu_product: event.target.value })}>
                <option value="">Selecciona producto</option>
                {products
                  .filter((product) => product.track_inventory)
                  .map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.name}
                    </option>
                  ))}
              </select>
            ) : (
              <select value={movementForm.inventory_item} onChange={(event) => setMovementForm({ ...movementForm, inventory_item: event.target.value })}>
                <option value="">Selecciona componente</option>
                {items.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            )}
            <select value={movementForm.movement_type} onChange={(event) => setMovementForm({ ...movementForm, movement_type: event.target.value })}>
              <option value="in">Entrada</option>
              <option value="out">Salida</option>
              <option value="adjustment">Ajuste</option>
            </select>
            <input placeholder="Cantidad" value={movementForm.quantity} onChange={(event) => setMovementForm({ ...movementForm, quantity: event.target.value })} />
            <textarea placeholder="Nota o motivo" value={movementForm.note} onChange={(event) => setMovementForm({ ...movementForm, note: event.target.value })} />
            <button type="submit">Registrar movimiento</button>
          </form>
        </Modal>
      ) : null}

      {showRecipeModal ? (
        <Modal title="Relacionar receta" description="Indica que item de inventario consume cada producto del menu." onClose={() => setShowRecipeModal(false)}>
          <form className="stack-form" onSubmit={saveRecipe}>
            <select value={recipeForm.menu_product} onChange={(event) => setRecipeForm({ ...recipeForm, menu_product: event.target.value })}>
              <option value="">Producto del menu</option>
              {products.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.name}
                </option>
              ))}
            </select>
            <select value={recipeForm.inventory_item} onChange={(event) => setRecipeForm({ ...recipeForm, inventory_item: event.target.value })}>
              <option value="">Item de inventario</option>
              {items.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
            <input placeholder="Cantidad requerida" value={recipeForm.quantity_required} onChange={(event) => setRecipeForm({ ...recipeForm, quantity_required: event.target.value })} />
            <button type="submit">Guardar receta</button>
          </form>
        </Modal>
      ) : null}
    </div>
  );
}
