import apiClient, { type ApiResponse } from "./api";
import { Sun, PlugZap, BatteryCharging, Home, Network, Zap, ShieldCheck } from "lucide-react";
import { SERVICES_DATA, type ServiceItem } from "../pages/services/data/servicesData";

const iconMap: Record<string, typeof Sun> = {
  Sun,
  PlugZap,
  BatteryCharging,
  Home,
  Network,
  Zap,
  ShieldCheck,
};

function mapBackendService(raw: any): ServiceItem {
  return {
    id: raw._id || raw.slug,
    slug: raw.slug,
    title: raw.title,
    shortDesc: raw.shortDesc,
    tagline: raw.tagline || '',
    heroImage: raw.heroImage?.url || raw.heroImage || '/assets/banner/banner-solar-field.webp',
    cardImage: raw.cardImage?.url || raw.cardImage || '/assets/residential-solar.webp',
    icon: iconMap[raw.iconName] || Sun,
    badge: raw.badge || 'Clean Energy Council Approved',
    stats: raw.stats || {
      stat1Label: 'Power Bill Reduction',
      stat1Value: 'Up to 80%',
      stat2Label: 'Linear Warranty',
      stat2Value: '25-Year',
      stat3Label: 'Turnkey Install',
      stat3Value: '1-Day',
    },
    benefitsTitle: raw.benefitsTitle || 'Benefits of Installing Solar',
    benefitsSubtitle: raw.benefitsSubtitle || '',
    benefits: raw.benefits || [],
    processTitle: raw.processTitle || 'Our Proven Installation Process',
    processSubtitle: raw.processSubtitle || '',
    process: raw.process || [],
    whyChoosePoints: raw.whyChoosePoints || [],
    packagesTitle: raw.packagesTitle || 'System Packages',
    packagesSubtitle: raw.packagesSubtitle || '',
    packages: raw.packages || [],
    recentInstallations: (raw.recentInstallations || []).map((inst: any) => ({
      title: inst.title,
      location: inst.location,
      state: inst.state,
      capacity: inst.capacity,
      details: inst.details,
      image: inst.image?.url || inst.image || '/assets/banner/banner-13kw-battery.webp',
      tag: inst.tag || 'Residential',
    })),
  };
}

export const serviceService = {
  async getServices(): Promise<ServiceItem[]> {
    try {
      const res: ApiResponse<any> = await apiClient('/api/services');
      if (res.success && res.data) {
        const list = Array.isArray(res.data) ? res.data : res.data.data || [];
        if (list.length > 0) {
          return list.map(mapBackendService);
        }
      }
    } catch {
      // Fallback to static services
    }
    return SERVICES_DATA;
  },

  async getServiceBySlug(slug: string): Promise<ServiceItem> {
    try {
      const res: ApiResponse<any> = await apiClient(`/api/services/${encodeURIComponent(slug)}`);
      if (res.success && res.data) {
        const raw = res.data && typeof res.data === 'object' && 'title' in res.data ? res.data : res.data.data;
        if (raw) {
          return mapBackendService(raw);
        }
      }
    } catch {
      // Fallback
    }

    const found = SERVICES_DATA.find((s) => s.slug === slug || s.id === slug);
    if (found) {
      return found;
    }

    throw new Error(`Service '${slug}' not found`);
  },
};

export default serviceService;
