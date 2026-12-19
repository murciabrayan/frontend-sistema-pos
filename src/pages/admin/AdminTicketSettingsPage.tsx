import { ChangeEvent, useMemo, useState } from "react";

const defaultTicketConfig = {
  restaurantName: "Restaurant POS",
  nit: "900123456-7",
  address: "Calle 123 #45-67",
  phone: "+57 300 000 0000",
  footer: "Gracias por su visita",
  resolution: "Resolucion DIAN pendiente",
  logo: "",
};

export function AdminTicketSettingsPage() {
  const [config, setConfig] = useState(defaultTicketConfig);

  const handleLogo = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setConfig((current) => ({ ...current, logo: String(reader.result || "") }));
    };
    reader.readAsDataURL(file);
  };

  const previewDate = useMemo(() => new Date().toLocaleString(), []);

  return (
    <div className="ticket-settings-grid">
      <section className="panel-card accent-card">
        <div className="section-heading">
          <h3>Configuracion de factura / ticket</h3>
          <span>Plantilla base editable</span>
        </div>

        <div className="stack-form">
          <input value={config.restaurantName} onChange={(event) => setConfig({ ...config, restaurantName: event.target.value })} placeholder="Nombre del negocio" />
          <input value={config.nit} onChange={(event) => setConfig({ ...config, nit: event.target.value })} placeholder="NIT" />
          <input value={config.address} onChange={(event) => setConfig({ ...config, address: event.target.value })} placeholder="Direccion" />
          <input value={config.phone} onChange={(event) => setConfig({ ...config, phone: event.target.value })} placeholder="Telefono" />
          <input value={config.resolution} onChange={(event) => setConfig({ ...config, resolution: event.target.value })} placeholder="Resolucion fiscal" />
          <textarea value={config.footer} onChange={(event) => setConfig({ ...config, footer: event.target.value })} placeholder="Pie de pagina del ticket" />
          <label className="upload-field">
            <span>Subir logo</span>
            <input type="file" accept="image/*" onChange={handleLogo} />
          </label>
        </div>
      </section>

      <section className="panel-card">
        <div className="section-heading">
          <h3>Vista previa del ticket</h3>
          <span>Plantilla editable</span>
        </div>

        <article className="ticket-preview-card">
          {config.logo ? <img src={config.logo} alt="Logo del restaurante" className="ticket-preview-logo" /> : null}
          <h4>{config.restaurantName}</h4>
          <p>NIT: {config.nit}</p>
          <p>{config.address}</p>
          <p>{config.phone}</p>
          <p>{config.resolution}</p>
          <div className="ticket-preview-divider" />
          <p>Ticket: TKT-20260323-001</p>
          <p>Fecha: {previewDate}</p>
          <p>Mesa: M-04</p>
          <p>Mesero: Laura Perez</p>
          <div className="ticket-preview-divider" />
          <div className="ticket-item-row">
            <span>2 x Pasta Alfredo</span>
            <strong>$ 42.000</strong>
          </div>
          <div className="ticket-item-row">
            <span>1 x Limonada</span>
            <strong>$ 8.000</strong>
          </div>
          <div className="ticket-preview-divider" />
          <div className="ticket-item-row">
            <span>Total</span>
            <strong>$ 50.000</strong>
          </div>
          <p className="ticket-footer-copy">{config.footer}</p>
        </article>
      </section>
    </div>
  );
}
