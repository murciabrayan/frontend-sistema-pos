import { FormEvent, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";

import { roleHome } from "../lib/role-home";
import { useAuth } from "../modules/auth/AuthContext";

const loginImage = "/src/assets/imagen1.jpg";

export function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("admin@pos.local");
  const [password, setPassword] = useState("Admin12345!");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (user) {
    return <Navigate to={roleHome[user.role]} replace />;
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    try {
      setLoading(true);
      setError("");
      const currentUser = await login({ email, password });
      navigate(roleHome[currentUser.role], { replace: true });
    } catch {
      setError("Credenciales invalidas o backend no disponible.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-shell">
      <section className="login-panel login-hero">
        <div className="login-hero-image-wrap">
          <img src={loginImage} alt="Vista del restaurante" className="login-hero-image" />
        </div>
        <p className="eyebrow">Sistema POS Restaurante</p>
        <h1>Operacion, cocina, caja e inventario en una sola plataforma.</h1>
        <p>
          Diseñado para restaurantes con atencion en mesa, estaciones de produccion y control de stock en tiempo real.
        </p>
        <div className="hero-highlights">
          <article>
            <strong>Admin</strong>
            <span>Usuarios, espacios, mesas, menu e inventario</span>
          </article>
          <article>
            <strong>Mesero</strong>
            <span>Mesas, pedidos y seguimiento del servicio</span>
          </article>
          <article>
            <strong>Caja</strong>
            <span>Cobros, cierre y tickets imprimibles</span>
          </article>
        </div>
      </section>

      <form className="login-form" onSubmit={handleSubmit}>
        <div>
          <p className="eyebrow">Acceso</p>
          <h2>Iniciar sesion</h2>
        </div>
        <label>
          Email
          <input value={email} onChange={(event) => setEmail(event.target.value)} />
        </label>
        <label>
          Password
          <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} />
        </label>
        {error ? <div className="error-banner">{error}</div> : null}
        <button disabled={loading}>{loading ? "Ingresando..." : "Iniciar sesion"}</button>
        <p className="helper-copy">Usuario demo: `admin@pos.local` / `Admin12345!`</p>
      </form>
    </div>
  );
}
