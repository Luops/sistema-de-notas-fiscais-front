import api from "@/lib/api";
import {
  NotaFiscal,
  NotaFiscalCreateRequest,
  ItemNotaCreateRequest,
  ItemNotaUpdateRequest,
  PageResponse,
  NotaListResponseDTO,
} from "@/types";

export const notaService = {
  async findAll(): Promise<NotaListResponseDTO[]> {
    const response = await api.get("/notas/findAll");
    return response.data.data || [];
  },

  async paginated(page = 0, size = 10): Promise<PageResponse<NotaFiscal>> {
    const response = await api.get<PageResponse<NotaFiscal>>(
      "/notas/paginated",
      { params: { page, size } },
    );
    return response.data;
  },

  async findById(id: number): Promise<NotaFiscal> {
    const response = await api.get(`/notas/findById/${id}`);
    return response.data.data;
  },

  async findByDataCriacaoRange(
    dataInicio: string,
    dataFim: string,
  ): Promise<NotaFiscal[]> {
    const response = await api.get("/notas/data-criacao", {
      params: { dataInicio, dataFim },
    });

    return response.data;
  },

  async findByFilters(
    periodo: string,
    status: string,
    tipoDeData: string,
  ): Promise<NotaListResponseDTO[]> {
    const response = await api.get("/notas/filtros", {
      params: { periodo, status, tipoDeData },
    });
    return response.data || [];
  },

  async findByNumeroAndEmpresa(
    empresaId: number,
    numero: string,
  ): Promise<NotaFiscal> {
    const response = await api.get<NotaFiscal>(
      "/notas/find-by-numero-and-empresa",
      { params: { empresaId, numero } },
    );
    return response.data;
  },

  async findByCodigo(codigo: string): Promise<NotaFiscal> {
    const response = await api.get(`/notas/findByCodigo/${codigo}`);
    return response.data.data;
  },

  async create(data: NotaFiscalCreateRequest): Promise<NotaFiscal> {
    const response = await api.post("/notas/create", data);
    return response.data;
  },

  async addItem(
    notaId: number,
    data: ItemNotaCreateRequest,
  ): Promise<NotaFiscal> {
    const response = await api.post(`/notas/${notaId}/add-item`, data);
    return response.data;
  },

  async updateItem(
    notaId: number,
    itemId: number,
    data: ItemNotaUpdateRequest,
  ): Promise<NotaFiscal> {
    const response = await api.put<NotaFiscal>(
      `/notas/${notaId}/update-item/${itemId}`,
      data,
    );
    return response.data;
  },

  async removeItem(notaId: number, itemId: number): Promise<NotaFiscal> {
    const response = await api.delete<NotaFiscal>(
      `/notas/${notaId}/remove-item/${itemId}`,
    );
    return response.data;
  },

  async update(
    id: number,
    data: Partial<NotaFiscalCreateRequest>,
  ): Promise<NotaFiscal> {
    const response = await api.put<NotaFiscal>(`/notas/update/${id}`, data);
    return response.data;
  },

  async emitir(id: number): Promise<NotaFiscal> {
    const response = await api.post<NotaFiscal>(`/notas/${id}/emitir`);
    return response.data;
  },

  async marcarComoPagaSemNota(id: number): Promise<NotaFiscal> {
    const response = await api.put<NotaFiscal>(
      `/notas/${id}/marcar-paga-sem-nota`,
    );
    return response.data;
  },

  async cancel(id: number, justificativa?: string): Promise<NotaFiscal> {
    const response = await api.put(`/notas/cancel/${id}`, {
      justificativa,
    });
    return response.data;
  },
};
