import { Navigate, Route, Routes } from "react-router-dom";

import { AdminLayout } from "./components/AdminLayout";
import { AppLayout } from "./components/AppLayout";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { RoleRoute } from "./components/RoleRoute";
import { LoginPage } from "./pages/LoginPage";
import { DashboardPage } from "./pages/DashboardPage";
import { ServicePage } from "./pages/ServicePage";
import { CashierPage } from "./pages/CashierPage";
import { ProductionPage } from "./pages/ProductionPage";
import { ProductsPage } from "./pages/ProductsPage";
import { TablesPage } from "./pages/TablesPage";
import { OrdersPage } from "./pages/OrdersPage";
import { TicketPage } from "./pages/TicketPage";
import { AdminUsersPage } from "./pages/admin/AdminUsersPage";
import { AdminSpacesPage } from "./pages/admin/AdminSpacesPage";
import { AdminFloorPage } from "./pages/admin/AdminFloorPage";
import { AdminCategoriesPage } from "./pages/admin/AdminCategoriesPage";
import { AdminProductsPage } from "./pages/admin/AdminProductsPage";
import { AdminInventoryPage } from "./pages/admin/AdminInventoryPage";
import { AdminTicketSettingsPage } from "./pages/admin/AdminTicketSettingsPage";

export function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route
          path="admin"
          element={
            <RoleRoute allowedRoles={["admin"]}>
              <AdminLayout />
            </RoleRoute>
          }
        >
          <Route index element={<Navigate to="/admin/users" replace />} />
          <Route path="users" element={<AdminUsersPage />} />
          <Route path="spaces" element={<AdminSpacesPage />} />
          <Route path="layout" element={<AdminFloorPage />} />
          <Route path="categories" element={<AdminCategoriesPage />} />
          <Route path="products" element={<AdminProductsPage />} />
          <Route path="inventory" element={<AdminInventoryPage />} />
          <Route path="tickets" element={<AdminTicketSettingsPage />} />
        </Route>
        <Route
          path="service"
          element={
            <RoleRoute allowedRoles={["waiter", "admin"]}>
              <ServicePage />
            </RoleRoute>
          }
        />
        <Route
          path="cashier"
          element={
            <RoleRoute allowedRoles={["cashier", "admin"]}>
              <CashierPage />
            </RoleRoute>
          }
        />
        <Route
          path="production"
          element={
            <RoleRoute allowedRoles={["kitchen", "bar", "admin"]}>
              <ProductionPage />
            </RoleRoute>
          }
        />
        <Route path="products" element={<ProductsPage />} />
        <Route path="tables" element={<TablesPage />} />
        <Route path="orders" element={<OrdersPage />} />
        <Route path="tickets/:saleId" element={<TicketPage />} />
      </Route>
    </Routes>
  );
}
