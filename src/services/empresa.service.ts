import api from "@/lib/api";
import { Empresa, EmpresaCreateRequest } from "@/types";

export const empresaService = {
  async findById(id: number): Promise<Empresa> {
    const response = await api.get<Empresa>(`/empresa/findById/${id}`);
    return response.data;
  },

  async findAll(): Promise<Empresa[]> {
    const response = await api.get(`/empresa/findAll`);
    console.log(response.data);
    return response.data.data;
  },

  async create(data: EmpresaCreateRequest): Promise<Empresa> {
    const response = await api.post("/empresa/create", data);
    return response.data;
  },

  async update(
    id: number,
    data: Partial<EmpresaCreateRequest>,
  ): Promise<Empresa> {
    const response = await api.put<Empresa>(`/empresa/update/${id}`, data);
    return response.data;
  },

  async softDelete(id: number): Promise<void> {
    await api.put(`/empresa/update/softDelete/${id}`);
  },

  async activate(id: number): Promise<void> {
    await api.put(`/empresa/update/activate/${id}`);
  },

  async delete(id: number): Promise<void> {
    await api.delete(`/empresa/delete/${id}`);
  },

  async uploadCertificado(
    id: number,
    file: File,
    senha: string,
  ): Promise<void> {
    const formData = new FormData();
    formData.append("arquivo", file);
    formData.append("senha", senha);
    await api.post(`/empresa/${id}/certificado/upload`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  async getCertificado(id: number): Promise<unknown> {
    const response = await api.get(`/empresa/${id}/certificado`);
    return response.data;
  },

  async deleteCertificado(id: number): Promise<void> {
    await api.delete(`/empresa/${id}/certificado`);
  },
};
