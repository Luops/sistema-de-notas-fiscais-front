import api from "@/lib/api";
import { LoginRequest, LoginResponse, Usuario } from "@/types";

export const authService = {
  async login(data: LoginRequest): Promise<LoginResponse> {
    const response = await api.post<LoginResponse>(
      "/usuario/auth/login",
      data
    );

    return response.data;
  },

  setToken(token: string) {
    localStorage.setItem("token", token);
  },

  getToken(): string | null {
    if (typeof window === "undefined") return null;
    return localStorage.getItem("token");
  },

  setUser(user: Usuario) {
    localStorage.setItem("user", JSON.stringify(user));
  },

  getUser(): Usuario | null {
    if (typeof window === "undefined") return null;

    const user = localStorage.getItem("user");

    // Verificar se é null, undefined, ou string "undefined"
    if (!user || user === "undefined" || user === "null") {
      return null;
    }

    try {
      return JSON.parse(user);
    } catch (error) {
      console.error("Erro ao fazer parse do usuário:", error);
      // Se der erro no parse, limpar localStorage
      localStorage.removeItem("user");
      return null;
    }
  },

  logout() {
    if (typeof window === "undefined") return;

    console.log("🔴 Fazendo logout...");

    // Limpar localStorage
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    console.log("✅ LocalStorage limpo");

    // IMPORTANTE: Redirecionar COM reload
    window.location.replace("/login");

    // Ou use href
    // window.location.href = "/login";

  },

  isAuthenticated(): boolean {
    return !!this.getToken();
  },
};
