"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { authService } from "@/services/auth.service";
import { Usuario } from "@/types";

interface AuthContextData {
  user: Usuario | null;
  token: string | null;
  isAuthenticated: boolean;
  logout: () => void;
}

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Usuario | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    console.log("🔵 AuthProvider useEffect executado");

    try {
      const storedToken = authService.getToken();
      const storedUser = authService.getUser();

      console.log("🔵 Token recuperado:", storedToken);
      console.log("🔵 User recuperado:", storedUser);

      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(storedUser);
      }
    } catch (error) {
      console.error("❌ Erro ao recuperar autenticação:", error);
      authService.logout();
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = () => {
    authService.logout();
    setUser(null);
    setToken(null);
  };

  // Não renderizar nada até carregar
  if (loading) {
    return null;
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        logout,
        isAuthenticated: !!token,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
