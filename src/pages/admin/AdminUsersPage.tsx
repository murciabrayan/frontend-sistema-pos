import { FormEvent, useEffect, useState } from "react";

import { Modal } from "../../components/Modal";
import { api } from "../../lib/api";
import type { ApiListResponse, UserSummary, UserRole } from "../../types";

const emptyForm = {
  nombre: "",
  email: "",
  password: "",
  role: "waiter" as UserRole,
  is_active: true,
};

export function AdminUsersPage() {
  const [users, setUsers] = useState<UserSummary[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [showModal, setShowModal] = useState(false);

  const loadUsers = async () => {
    const response = await api.get<ApiListResponse<UserSummary>>("/users/?page_size=100");
    setUsers(response.data.results);
  };

  useEffect(() => {
    loadUsers().catch(() => setMessage("No fue posible cargar usuarios."));
  }, []);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    try {
      if (editingId) {
        await api.patch(`/users/${editingId}/`, form);
      } else {
        await api.post("/users/", form);
      }
      setForm(emptyForm);
      setEditingId(null);
      setShowModal(false);
      setMessage("Usuario guardado correctamente.");
      await loadUsers();
    } catch {
      setMessage("No fue posible guardar el usuario.");
    }
  };

  const handleEdit = (user: UserSummary) => {
    setEditingId(user.id);
    setForm({
      nombre: user.nombre,
      email: user.email,
      password: "",
      role: user.role,
      is_active: user.is_active,
    });
  };

  const toggleActive = async (user: UserSummary) => {
    await api.patch(`/users/${user.id}/`, { is_active: !user.is_active });
    await loadUsers();
  };

  return (
    <div className="admin-module-grid">
      <section className="panel-card accent-card">
        <div className="section-heading">
          <h3>Gestion de usuarios</h3>
          <span>{users.length} perfiles</span>
        </div>
        <p className="page-copy">Crea administradores, meseros, cajeros y personal de produccion desde un flujo mas limpio.</p>
        <button onClick={() => setShowModal(true)}>Nuevo usuario</button>

        {message ? <div className="info-banner">{message}</div> : null}
      </section>

      <section className="panel-card">
        <div className="section-heading">
          <h3>Equipo y perfiles</h3>
          <span>Gestion individual</span>
        </div>

        <div className="table-panel">
          <div className="table-panel-head five-cols">
            <span>Nombre</span>
            <span>Correo</span>
            <span>Rol</span>
            <span>Estado</span>
            <span>Acciones</span>
          </div>
          {users.map((user) => (
            <div key={user.id} className="table-panel-row five-cols">
              <strong>{user.nombre}</strong>
              <span>{user.email}</span>
              <span className={`pill role-${user.role}`}>{user.role}</span>
              <span>{user.is_active ? "Activo" : "Inactivo"}</span>
              <div className="row-actions">
                <button
                  onClick={() => {
                    handleEdit(user);
                    setShowModal(true);
                  }}
                >
                  Editar
                </button>
                <button className="ghost-button" onClick={() => toggleActive(user)}>
                  {user.is_active ? "Desactivar" : "Activar"}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {showModal ? (
        <Modal
          title={editingId ? "Editar usuario" : "Nuevo usuario"}
          description="Configura el perfil y permisos base del usuario."
          onClose={() => {
            setShowModal(false);
            setEditingId(null);
            setForm(emptyForm);
          }}
        >
          <form className="stack-form" onSubmit={handleSubmit}>
            <input placeholder="Nombre completo" value={form.nombre} onChange={(event) => setForm({ ...form, nombre: event.target.value })} />
            <input placeholder="Correo" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
            <input placeholder="Contrasena" type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
            <select value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value as UserRole })}>
              <option value="admin">Admin</option>
              <option value="waiter">Mesero</option>
              <option value="cashier">Cajero</option>
              <option value="kitchen">Cocina</option>
              <option value="bar">Barra</option>
            </select>
            <label className="switch-row">
              <input type="checkbox" checked={form.is_active} onChange={(event) => setForm({ ...form, is_active: event.target.checked })} />
              Usuario activo
            </label>
            <button type="submit">{editingId ? "Actualizar usuario" : "Crear usuario"}</button>
          </form>
        </Modal>
      ) : null}
    </div>
  );
}
