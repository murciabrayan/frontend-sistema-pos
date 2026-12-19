import { useFetch } from "../hooks/useFetch";
import type { ApiListResponse, MenuProduct } from "../types";

export function ProductsPage() {
  const { data, loading, error } = useFetch<ApiListResponse<MenuProduct>>("/products/");

  if (loading) return <div>Cargando productos...</div>;
  if (error || !data) return <div>{error}</div>;

  return (
    <section>
      <div className="page-header">
        <div>
          <p className="eyebrow">Catalogo</p>
          <h2>Menu del restaurante</h2>
        </div>
      </div>

      <div className="card-grid">
        {data.results.map((product) => (
          <article key={product.id} className="product-card">
            <strong>{product.name}</strong>
            <span>{product.category_name}</span>
            <p>SKU: {product.sku}</p>
            <p>Estacion: {product.station}</p>
            <p>$ {product.price}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
