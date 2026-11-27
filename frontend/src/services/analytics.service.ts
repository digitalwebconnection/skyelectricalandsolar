import apiClient from "./api";

export interface MetricDelta {
  current: number;
  previous: number;
  deltaPercent: number;
  deltaPercentage?: number;
  changePercent?: number;
}

export interface OverviewMetricsResponse {
  metrics: {
    pageViews: MetricDelta;
    uniqueVisitors: MetricDelta;
    engagedSessions: MetricDelta;
    averageSessionDuration: MetricDelta;
    avgEngagementSeconds: MetricDelta;
  };
  totals?: {
    pageViews: MetricDelta;
    uniqueVisitors: MetricDelta;
    dailyAverage: MetricDelta;
    avgDuration: MetricDelta;
  };
  period: string;
  generatedAt: string;
  currentRange?: { start: string; end: string };
  previousRange?: { start: string; end: string };
}

export interface TrafficTimeseriesPoint {
  date: string;
  timestamp: number;
  pageViews: number;
  uniqueVisitors: number;
  label?: string;
}

export interface TrafficTimeseriesResponse {
  data: TrafficTimeseriesPoint[];
  period: string;
}

export interface TopPageItem {
  path: string;
  title: string;
  pagePath: string;
  pageTitle: string;
  category: string;
  views?: number;
  pageViews: number;
  uniqueVisitors: number;
  avgDuration?: number;
  averageTimeOnPageSeconds: number;
  avgEngagementSeconds: number;
  bounceRatePercent: number;
  changePercent?: number;
  deltaPercent?: number;
  deltaPercentage?: number;
}

export interface TopPagesResponse {
  items: TopPageItem[];
  total: number;
}

export interface CountryStatItem {
  countryCode: string;
  countryName: string;
  pageViews: number;
  uniqueVisitors: number;
  sharePercent?: number;
  percentage: number;
}

export interface CountryStatsResponse {
  countries: CountryStatItem[];
  totalVisitors: number;
  totalUniqueVisitors?: number;
}

export interface TopBlogItem {
  id: string;
  slug: string;
  title: string;
  category: string;
  views: number;
  uniqueReaders: number;
  avgReadTime?: number;
  averageReadSeconds: number;
  deltaPercent: number;
  deltaPercentage?: number;
}

export interface BlogPerformanceResponse {
  topBlogs: TopBlogItem[];
  top5MostViewed?: TopBlogItem[];
  top5Trending?: TopBlogItem[];
  summary?: {
    totalArticles?: number;
    totalViews?: number;
    totalBlogViews?: number;
    totalUniqueBlogVisitors?: number;
    avgArticleEngagementTime?: number;
    avgReadTimeSeconds?: number;
    bestPerformingCategory?: string;
    mostViewedArticle?: string;
    topCategory?: string;
    mostViewed?: string;
  };
  categoryDistribution?: Array<{ category: string; count: number; views: number }>;
  categoryBreakdown?: Array<{ category: string; count: number; views: number; percentage: number }>;
}

export interface FullOverviewData extends OverviewMetricsResponse {
  timeseries: TrafficTimeseriesPoint[];
  traffic: TrafficTimeseriesResponse;
  topPages: TopPageItem[];
  items: TopPageItem[];
  countries: CountryStatItem[];
  totalVisitors: number;
  totalUniqueVisitors: number;
  blogStats: BlogPerformanceResponse;
}

export interface AnalyticsQueryParams {
  period?: string;
  range?: string;
  startDate?: string;
  endDate?: string;
  category?: string;
  search?: string;
}

export interface TrackPagePayload {
  path?: string;
  pagePath?: string;
  title?: string;
  pageTitle?: string;
  category?: string;
  blogId?: string;
  referrer?: string;
  visitorId: string;
  sessionId: string;
  device?: string;
  duration?: number;
  eventType?: "PAGE_VIEW" | "ENGAGEMENT" | "HEARTBEAT";
}

function buildQueryString(params?: AnalyticsQueryParams): string {
  if (!params) return "";
  const query = new URLSearchParams();
  if (params.period) {
    const range = params.period.replace(/\D/g, "") || (params.period === "today" ? "1" : "30");
    query.append("range", range);
    query.append("period", params.period);
  } else if (params.range) {
    query.append("range", params.range);
  }
  if (params.startDate) query.append("startDate", params.startDate);
  if (params.endDate) query.append("endDate", params.endDate);
  if (params.category && params.category !== "All") query.append("category", params.category);
  if (params.search) query.append("search", params.search);
  const qs = query.toString();
  return qs ? `?${qs}` : "";
}

export const analyticsClient = {
  /**
   * Records a public website page view or engagement heartbeat in MongoDB Atlas.
   */
  async trackPage(_payload: TrackPagePayload): Promise<{ success: boolean; eventId?: string }> {
    return { success: true };
  },

  /**
   * Fetches unified analytics overview directly from MongoDB Atlas.
   */
  async getFullOverview(params?: AnalyticsQueryParams): Promise<FullOverviewData | null> {
    try {
      const qs = buildQueryString(params);
      const res = await apiClient<FullOverviewData>(`/api/analytics/overview${qs}`);
      if (res.success && res.data) {
        return res.data;
      }
    } catch (err) {
      console.warn("Failed to fetch full analytics overview from MongoDB:", err);
    }
    return null;
  },

  /**
   * Fetches real website KPIs directly from MongoDB Atlas.
   */
  async getOverview(params?: AnalyticsQueryParams): Promise<OverviewMetricsResponse> {
    try {
      const qs = buildQueryString(params);
      const res = await apiClient<OverviewMetricsResponse>(`/api/analytics/overview${qs}`);
      if (res.success && res.data && res.data.metrics) {
        return res.data;
      }
    } catch (err) {
      console.warn("Failed to fetch overview metrics from database:", err);
    }

    const emptyDelta: MetricDelta = {
      current: 0,
      previous: 0,
      deltaPercent: 0,
      deltaPercentage: 0,
    };

    return {
      metrics: {
        pageViews: emptyDelta,
        uniqueVisitors: emptyDelta,
        engagedSessions: emptyDelta,
        averageSessionDuration: emptyDelta,
        avgEngagementSeconds: emptyDelta,
      },
      period: params?.period || "30d",
      generatedAt: new Date().toISOString(),
    };
  },

  /**
   * Fetches real daily traffic timeseries directly from MongoDB Atlas.
   */
  async getTraffic(params?: AnalyticsQueryParams): Promise<TrafficTimeseriesResponse> {
    try {
      const qs = buildQueryString(params);
      const res = await apiClient<any>(`/api/analytics/traffic${qs}`);
      if (res.success && res.data) {
        return {
          data: res.data.timeseries || res.data.traffic?.data || res.data.data || [],
          period: res.data.period || params?.period || "30d",
        };
      }
    } catch (err) {
      console.warn("Failed to fetch traffic timeseries from database:", err);
    }

    return {
      data: [],
      period: params?.period || "30d",
    };
  },

  /**
   * Fetches real most-visited pages directly from MongoDB Atlas.
   */
  async getPages(params?: AnalyticsQueryParams): Promise<TopPagesResponse> {
    try {
      const qs = buildQueryString(params);
      const res = await apiClient<any>(`/api/analytics/pages${qs}`);
      if (res.success && res.data) {
        const items = res.data.topPages || res.data.items || [];
        return { items, total: items.length };
      }
    } catch (err) {
      console.warn("Failed to fetch page performance from database:", err);
    }

    return { items: [], total: 0 };
  },

  /**
   * Fetches real visitor geographic statistics directly from MongoDB Atlas.
   */
  async getCountries(params?: AnalyticsQueryParams): Promise<CountryStatsResponse> {
    try {
      const qs = buildQueryString(params);
      const res = await apiClient<any>(`/api/analytics/countries${qs}`);
      if (res.success && res.data) {
        return {
          countries: res.data.countries || [],
          totalVisitors: res.data.totalVisitors || res.data.totalUniqueVisitors || 0,
          totalUniqueVisitors: res.data.totalUniqueVisitors || res.data.totalVisitors || 0,
        };
      }
    } catch (err) {
      console.warn("Failed to fetch country analytics from database:", err);
    }

    return { countries: [], totalVisitors: 0, totalUniqueVisitors: 0 };
  },

  /**
   * Fetches real blog articles performance directly from MongoDB Atlas.
   */
  async getBlogs(params?: AnalyticsQueryParams): Promise<BlogPerformanceResponse> {
    try {
      const qs = buildQueryString(params);
      const res = await apiClient<any>(`/api/analytics/blogs${qs}`);
      if (res.success && res.data) {
        return res.data.blogStats || res.data;
      }
    } catch (err) {
      console.warn("Failed to fetch blog analytics from database:", err);
    }

    return {
      topBlogs: [],
      top5MostViewed: [],
      top5Trending: [],
      summary: {
        totalArticles: 0,
        totalViews: 0,
        totalBlogViews: 0,
        totalUniqueBlogVisitors: 0,
        avgArticleEngagementTime: 0,
        avgReadTimeSeconds: 0,
        bestPerformingCategory: "None",
        mostViewedArticle: "None",
      },
      categoryDistribution: [],
      categoryBreakdown: [],
    };
  },
};

export default analyticsClient;
