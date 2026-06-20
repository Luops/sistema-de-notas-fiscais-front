import api from "@/lib/api";
import { NCMInfo } from "@/types";

export const ncmService = {
  async consultar(ncm: string): Promise<NCMInfo> {
    const response = await api.get<NCMInfo>(`/ncm/consultar/${ncm}`);
    return response.data;
  },

  async aliquotas(ncm: string): Promise<NCMInfo> {
    const response = await api.get<NCMInfo>(`/ncm/aliquotas/${ncm}`);
    return response.data;
  },
};
