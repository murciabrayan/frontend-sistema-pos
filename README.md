# Restaurant POS · Frontend

Aplicación web para la operación de restaurantes con servicio en mesa. Desarrollada por **Brayan Murcia** como proyecto full-stack de portafolio.

## Funcionalidades

- Plano de espacios y mesas, apertura de pedidos y registro de productos.
- Paneles separados para administrador, mesero, cocina, barra y caja.
- Seguimiento de preparación, cierre de órdenes, cobro y generación del ticket.
- Administración de productos, categorías, inventario, recetas y usuarios.
- Autenticación JWT, rutas protegidas y navegación por rol.

## Tecnología y versiones

React 18.3 · TypeScript 5.7 · Vite 6.2 · React Router 6.30 · Axios 1.8. Las versiones exactas están fijadas en `package-lock.json`.

## Ejecutar

Requiere Node.js 20+ y el [backend de Restaurant POS](https://github.com/murciabrayan/backend-sistema-pos) operativo.

```bash
npm ci
```

Crea `.env` a partir de `.env.example` y configura `VITE_API_URL` con la URL de la API. Para desarrollo local, el valor habitual es `http://localhost:8000/api`.

```bash
npm run dev
npm run build
npm run preview
```

## Organización

- `src/pages/`: vistas operativas y administrativas.
- `src/modules/auth/`: sesión y autenticación.
- `src/components/`: componentes y rutas protegidas.
- `src/lib/`: cliente HTTP y navegación.

## Autor

**Brayan Murcia** · [GitHub](https://github.com/murciabrayan) · [Portafolio](https://portafolio-brayan.web.app/)
