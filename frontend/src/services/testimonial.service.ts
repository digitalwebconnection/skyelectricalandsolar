import apiClient, { type ApiResponse } from "./api";
import type { ReviewItem } from "../pages/home/components/ReviewsSection";

export const testimonialService = {
  async getTestimonials(): Promise<ReviewItem[]> {
    const res: ApiResponse<any> = await apiClient('/api/testimonials');
    if (!res.success || !res.data) {
      return [];
    }
    const list = Array.isArray(res.data) ? res.data : res.data.data || [];
    return list.map((item: any) => ({
      title: item.title,
      description: item.description,
      author: item.author,
      rating: item.rating || 5,
      image: item.image?.url || item.image || '/src/assets/customers/customer-1.webp',
      systemTag: item.systemTag,
      savings: item.savings,
    }));
  },
};

export default testimonialService;
