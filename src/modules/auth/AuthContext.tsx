import { createContext, useContext, useEffect, useState } from "react";

import { api } from "../../lib/api";
import { storage } from "../../lib/storage";
import type { AuthUser } from "../../types";

interface LoginInput {
  email: string;
  password: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  login: (input: LoginInput) => Promise<AuthUser>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = storage.getToken();
    if (!token) {
      setLoading(false);
      return;
    }

    api
      .get<AuthUser>("/auth/me/")
      .then((response) => setUser(response.data))
      .finally(() => setLoading(false));
  }, []);

  const login = async ({ email, password }: LoginInput) => {
    const response = await api.post("/auth/login/", { email, password });
    storage.setToken(response.data.access);
    const userResponse = await api.get<AuthUser>("/auth/me/");
    setUser(userResponse.data);
    return userResponse.data;
  };

  const logout = () => {
    storage.clearToken();
    setUser(null);
  };

  return <AuthContext.Provider value={{ user, loading, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
