import apiClient, { type ApiResponse } from "./api";

export interface ProjectItem {
  id: string;
  title: string;
  slug: string;
  location: string;
  state: "WA" | "NSW" | "QLD";
  capacity: string;
  details: string;
  image: string;
  tag: string;
  featured?: boolean;
}

export const projectService = {
  async getProjects(params?: { state?: string; featured?: boolean }): Promise<ProjectItem[]> {
    const query = new URLSearchParams();
    if (params?.state) query.append("state", params.state);
    if (params?.featured !== undefined) query.append("featured", String(params.featured));

    const endpoint = `/api/projects${query.toString() ? `?${query.toString()}` : ""}`;
    const res: ApiResponse<any> = await apiClient(endpoint);
    if (!res.success || !res.data) {
      return [];
    }
    const list = Array.isArray(res.data) ? res.data : res.data.data || [];
    return list.map((item: any) => ({
      id: item._id || item.slug,
      title: item.title,
      slug: item.slug,
      location: item.location,
      state: item.state,
      capacity: item.capacity,
      details: item.details,
      image: item.image?.url || item.image || '/assets/banner/banner-13kw-battery.webp',
      tag: item.tag || 'Solar Installation',
      featured: item.featured,
    }));
  },
};

export default projectService;
