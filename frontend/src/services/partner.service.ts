import apiClient, { type ApiResponse } from "./api";

export interface PartnerBrand {
  name: string;
  type: 'INVERTER' | 'PANEL' | 'BATTERY';
  country?: string;
  efficiency?: string;
  tier?: string;
  technology?: string;
  logo?: string;
}

export const partnerService = {
  async getPartners(type?: 'INVERTER' | 'PANEL' | 'BATTERY'): Promise<PartnerBrand[]> {
    const endpoint = `/api/partners${type ? `?type=${type}` : ''}`;
    const res: ApiResponse<any> = await apiClient(endpoint);
    if (!res.success || !res.data) {
      return [];
    }
    const list = Array.isArray(res.data) ? res.data : res.data.data || [];
    return list.map((item: any) => ({
      name: item.name,
      type: item.type,
      country: item.country,
      efficiency: item.efficiency,
      tier: item.tier,
      technology: item.technology,
      logo: item.logo?.url || item.logo,
    }));
  },
};

export default partnerService;
