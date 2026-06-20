import api from "@/lib/api";
import { TipoProduto, TipoProdutoCreateRequest } from "@/types";

export const tipoProdutoService = {
  async findAll(): Promise<TipoProduto[]> {
    const response = await api.get("/tipoProduto/findAll");
    return response.data;
  },

  async findById(id: number): Promise<TipoProduto> {
    const response = await api.get<TipoProduto>(`/tipoProduto/findById/${id}`);
    return response.data;
  },

  async findByNome(nome: string): Promise<TipoProduto[]> {
    const response = await api.get<TipoProduto[]>(
      `/tipoProduto/findByNome/${nome}`
    );
    return response.data;
  },

  // O backend espera: {"nome": "nome"}
  // Authentication será coletado pelo token JWT
  async create(data: TipoProdutoCreateRequest): Promise<TipoProduto> {
    const response = await api.post("/tipoProduto/create", data);

    /*
    O token JWT vai no header automaticamente
    */

    return response.data;
  },

  async update(
    id: number,
    data: Partial<TipoProdutoCreateRequest>
  ): Promise<TipoProduto> {
    const response = await api.put<TipoProduto>(
      `/tipoProduto/update/${id}`,
      data
    );
    return response.data;
  },

  async softDelete(id: number): Promise<void> {
    await api.put(`/tipoProduto/update/softDelete/${id}`);
  },

  async activate(id: number): Promise<void> {
    await api.put(`/tipoProduto/update/activate/${id}`);
  },

  async delete(id: number): Promise<void> {
    await api.delete(`/tipoProduto/delete/${id}`);
  },
};
