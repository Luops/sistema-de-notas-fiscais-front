import api from "@/lib/api";
import {
  EmpresaUsuario,
  EmpresaUsuarioAssociarRequest,
  EmpresaUsuarioUpdatePerfilRequest,
} from "@/types";

export const empresaUsuarioService = {
  async associar(data: EmpresaUsuarioAssociarRequest): Promise<EmpresaUsuario> {
    const response = await api.post<EmpresaUsuario>(
      "/empresa-usuario/associar",
      data
    );
    return response.data;
  },

  async updatePerfil(
    data: EmpresaUsuarioUpdatePerfilRequest
  ): Promise<EmpresaUsuario> {
    const response = await api.post<EmpresaUsuario>(
      "/empresa-usuario/update-perfil",
      data
    );
    return response.data;
  },

  async findByEmpresaId(id: number): Promise<EmpresaUsuario[]> {
    const response = await api.get<EmpresaUsuario[]>(
      `/empresa-usuario/findByEmpresaId/${id}`
    );
    return response.data;
  },

  async findByPerfil(perfil: string): Promise<EmpresaUsuario[]> {
    const response = await api.get<EmpresaUsuario[]>(
      `/empresa-usuario/findByPerfil/${perfil}`
    );
    return response.data;
  },

  async findByUsuarioId(id: number): Promise<EmpresaUsuario[]> {
    const response = await api.get<EmpresaUsuario[]>(
      `/empresa-usuario/findByUsuarioId/${id}`
    );
    return response.data;
  },

  async getVinculo(
    empresaId: number,
    usuarioId: number
  ): Promise<EmpresaUsuario> {
    const response = await api.get<EmpresaUsuario>(
      "/empresa-usuario/vinculo",
      { params: { empresaId, usuarioId } }
    );
    return response.data;
  },
};
