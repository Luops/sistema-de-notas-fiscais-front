import axios, { AxiosError } from "axios";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api/v1";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

// Interceptor de REQUEST - Adicionar token automaticamente
api.interceptors.request.use(
  (config) => {
    console.log("🟢 REQUEST INTERCEPTOR EXECUTADO");
    console.log("URL:", config.url);
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("token");
      if (token && token !== "undefined" && token !== "null") {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => {
    console.log("🔴 REQUEST INTERCEPTOR - ERRO:", error);
    return Promise.reject(error);
  }
);

// ✅ RESPONSE INTERCEPTOR
api.interceptors.response.use(
  (response) => {
    console.log("🟢 RESPONSE INTERCEPTOR - SUCESSO");
    return response;
  },
  (error: AxiosError<any>) => {
    console.log("🔴 RESPONSE INTERCEPTOR - ERRO CAPTURADO");
    console.log("Status:", error.response?.status);
    console.log("Data:", error.response?.data);

    // Se o servidor respondeu com erro (4xx, 5xx)
    if (error.response) {
      const { status, data } = error.response;

      // Criar objeto de erro customizado
      const customError: any = new Error(
        data?.message || "Erro ao processar requisição"
      );

      customError.status = status;
      customError.data = data;
      customError.response = error.response;

      console.log("✅ Erro customizado criado:", customError.message);
      console.log("✅ Status do erro:", customError.status);

      // Logout automático se token expirado
      if (status === 401 && typeof window !== "undefined") {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        if (!window.location.pathname.includes("/login")) {
          window.location.href = "/login";
        }
      }

      return Promise.reject(customError);
    }

    // Servidor offline
    if (error.request) {
      console.log("🔴 SERVIDOR OFFLINE");
      const customError: any = new Error(
        "Servidor offline. Verifique sua conexão."
      );
      customError.isNetworkError = true;
      return Promise.reject(customError);
    }

    // Erro na configuração
    console.log("🔴 ERRO NA CONFIGURAÇÃO DA REQUISIÇÃO");
    return Promise.reject(error);
  }
);

export default api;
