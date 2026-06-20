import api from "@/lib/api";
import { Cliente, ClienteCreateRequest, ClienteList, PageResponse } from "@/types";

export const clienteService = {
  async findAll(): Promise<ClienteList[]> {
    const response = await api.get("/cliente/findAll");
    return response.data.data;
  },

  async paginated(
    page = 0,
    size = 10
  ): Promise<PageResponse<Cliente>> {
    const response = await api.get<PageResponse<Cliente>>(
      "/cliente/paginated",
      { params: { page, size } }
    );
    return response.data;
  },

  async findById(id: number): Promise<Cliente> {
    const response = await api.get(`/cliente/findById/${id}`);
    return response.data;
  },

  async findByCpfCnpj(cpfCnpj: string): Promise<Cliente> {
    const response = await api.get<Cliente>(
      `/cliente/findByCpfCnpj/${cpfCnpj}`
    );
    return response.data;
  },

  async create(data: ClienteCreateRequest): Promise<Cliente> {
    const response = await api.post<Cliente>("/cliente/create", data);
    return response.data;
  },

  async update(id: number, data: Partial<ClienteCreateRequest>): Promise<Cliente> {
    const response = await api.put<Cliente>(`/cliente/update/${id}`, data);
    return response.data;
  },

  async softDelete(id: number): Promise<void> {
    await api.put(`/cliente/update/softDelete/${id}`);
  },

  async activate(id: number): Promise<void> {
    await api.put(`/cliente/update/activate/${id}`);
  },

  async delete(id: number): Promise<void> {
    await api.delete(`/cliente/delete/${id}`);
  },
};
