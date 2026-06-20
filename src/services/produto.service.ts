import api from "@/lib/api";
import { Produto, ProdutoCreateRequest } from "@/types";

export const produtoService = {
  async findAll(): Promise<Produto[]> {
    const response = await api.get<Produto[]>("/produto/findAll");
    return response.data;
  },

  async findById(id: number): Promise<Produto> {
    const response = await api.get(`/produto/findById/${id}`);
    return response.data.data;
  },

  async findByTipoProdutoId(id: number): Promise<Produto[]> {
    const response = await api.get<Produto[]>(
      `/produto/findByTipoProdutoId/${id}`,
    );
    return response.data;
  },

  async findByNome(nome: string): Promise<Produto[]> {
    const response = await api.get<Produto[]>(`/produto/findByNome/${nome}`);
    return response.data;
  },

  async findByCodigo(codigo: string): Promise<Produto> {
    const response = await api.get<Produto>(`/produto/findByCodigo/${codigo}`);
    return response.data;
  },

  async create(data: ProdutoCreateRequest): Promise<Produto> {
    const response = await api.post("/produto/create", data);

    /**
     * O authentication do backend será coletado pelo interceptor JWT
     */

    return response.data;
  },

  async update(
    id: number,
    data: Partial<ProdutoCreateRequest>,
  ): Promise<Produto> {
    const response = await api.put<Produto>(`/produto/update/${id}`, data);
    return response.data;
  },

  async softDelete(id: number): Promise<void> {
    await api.put(`/produto/update/softDelete/${id}`);
  },

  async activate(id: number): Promise<void> {
    await api.put(`/produto/update/activate/${id}`);
  },

  async delete(id: number): Promise<void> {
    await api.delete(`/produto/delete/${id}`);
  },
};
