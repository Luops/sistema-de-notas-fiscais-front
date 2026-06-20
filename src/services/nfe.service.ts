import api from "@/lib/api";
import {
  NFeStatusServico,
  NFeEmissaoResponse,
  NFeCancelamentoResponse,
} from "@/types";

export const nfeService = {
  async statusServico(): Promise<NFeStatusServico> {
    const response = await api.get<NFeStatusServico>("/nfe/status-servico");
    return response.data;
  },

  async emitir(notaId: number): Promise<NFeEmissaoResponse> {
    const response = await api.post<NFeEmissaoResponse>(
      `/nfe/emitir/${notaId}`
    );
    return response.data;
  },

  async cancelar(
    notaId: number,
    justificativa: string
  ): Promise<NFeCancelamentoResponse> {
    const response = await api.post<NFeCancelamentoResponse>(
      `/nfe/cancelar/${notaId}`,
      { justificativa }
    );
    return response.data;
  },

  getDanfeUrl(notaId: number): string {
    const baseUrl =
      process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api/v1";
    return `${baseUrl}/nfe/${notaId}/danfe`;
  },

  getVisualizarDanfeUrl(notaId: number): string {
    const baseUrl =
      process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api/v1";
    return `${baseUrl}/nfe/${notaId}/danfe/visualizar`;
  },
};
