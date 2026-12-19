import { Navigate } from "react-router-dom";

import { useAuth } from "../modules/auth/AuthContext";
import type { UserRole } from "../types";

export function RoleRoute({ allowedRoles, children }: { allowedRoles: UserRole[]; children: JSX.Element }) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}
