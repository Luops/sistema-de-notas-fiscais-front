import api from "@/lib/api";
import { Usuario, UsuarioCreateRequest, UsuarioUpdateRequest } from "@/types";

export const usuarioService = {
  async findAll(): Promise<Usuario[]> {
    const response = await api.get("/usuario/findAll");
    return response.data.data;
  },

  async findById(id: number): Promise<Usuario> {
    const response = await api.get(`/usuario/findById/${id}`);
    return response.data;
  },

  async findByEmail(email: string): Promise<Usuario> {
    const response = await api.get(`/usuario/findByEmail/${email}`);
    return response.data;
  },

  async findByNome(nome: string): Promise<Usuario[]> {
    const response = await api.get(`/usuario/findByNome/${nome}`);
    return response.data;
  },

  async findByAtivo(ativo: boolean): Promise<Usuario[]> {
    const response = await api.get(`/usuario/findByAtivo/${ativo}`);
    return response.data;
  },

  async create(data: UsuarioCreateRequest): Promise<Usuario> {
    const response = await api.post("/usuario/create", data);
    return response.data;
  },

  async update(id: number, data: UsuarioUpdateRequest): Promise<Usuario> {
    const response = await api.put(`/usuario/update/${id}`, data);
    return response.data;
  },

  async softDelete(id: number): Promise<void> {
    await api.put(`/usuario/update/soft-delete/${id}`);
  },

  async activate(id: number): Promise<void> {
    await api.put(`/usuario/update/activate/${id}`);
  },

  async delete(id: number, senha: string): Promise<void> {
    await api.delete(`/usuario/delete/${id}`, { data: { senha } });
  },
};
