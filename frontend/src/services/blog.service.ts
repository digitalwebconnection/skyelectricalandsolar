import apiClient, { type ApiResponse } from "./api";
import type { BlogPost } from "../pages/blogs/data/blogData";
import type { BlogPostRecord } from "../types/blog.types";
import { cloudinaryService } from "./cloudinary.service";

export interface ApiCategory {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  featuredImageId?: string | null;
  displayOrder?: number;
  isActive?: boolean;
}

export interface ApiFeaturedImage {
  id?: string;
  fileName?: string;
  originalName?: string;
  mimeType?: string;
  url: string;
  public_id?: string;
  altText?: string | null;
  caption?: string | null;
}

export interface ApiBlogSeo {
  seoTitle?: string | null;
  metaDescription?: string | null;
  canonicalUrl?: string | null;
  keywords?: string[];
  ogTitle?: string | null;
  ogDescription?: string | null;
  ogImage?: {
    id?: string;
    url: string;
  } | null;
}

export interface ApiBlogContent {
  postId?: string;
  renderedHtml?: string;
  plainText?: string;
  proseMirrorJson?: unknown;
}

export interface ApiBlogPost {
  _id?: string;
  id?: string;
  title: string;
  slug: string;
  status: "DRAFT" | "SCHEDULED" | "PUBLISHED" | "ARCHIVED";
  publishedAt?: string | null;
  scheduledFor?: string | null;
  readingTimeMinutes?: number;
  featuredImageId?: string | null;
  categoryId?: string;
  categoryName?: string;
  summary: string;
  authorId?: string | null;
  authorName: string;
  authorRole: string;
  tags?: string[] | string;
  keyTakeaways?: string[] | string;
  viewCount?: number;
  createdAt?: string;
  updatedAt?: string;
  category?: ApiCategory;
  featuredImage?: ApiFeaturedImage | null;
  seo?: ApiBlogSeo;
  content?: ApiBlogContent;
}

export interface ApiBlogListResponse {
  items: ApiBlogPost[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

/**
 * Parses raw rendered HTML from the backend Tiptap / ProseMirror engine
 * into structured chapters and bullet points so the UI components work seamlessly.
 */
function parseHtmlToSections(
  html?: string,
  summary?: string,
  keyTakeaways?: string[]
): BlogPost["content"] {
  if (!html) {
    return {
      introduction: summary || "",
      sections: [
        {
          heading: "Overview & Analysis",
          paragraphs: [summary || ""],
          keyPoints: keyTakeaways && keyTakeaways.length > 0 ? keyTakeaways : undefined,
        },
      ],
      conclusion:
        "Contact Sky Electrical & Solar for an exact itemized calculation tailored to your address.",
      renderedHtml: "",
    };
  }

  const firstHeaderMatch = html.match(/<h[2-4][^>]*>/i);
  let intro = summary || "";
  let restHtml = html;

  if (firstHeaderMatch && firstHeaderMatch.index !== undefined) {
    const beforeFirstHeader = html.substring(0, firstHeaderMatch.index);
    const pMatches = [...beforeFirstHeader.matchAll(/<p[^>]*>(.*?)<\/p>/gis)];
    if (pMatches.length > 0) {
      intro = pMatches
        .map((m) => m[1].replace(/<[^>]+>/g, "").trim())
        .filter(Boolean)
        .join(" ");
    }
    restHtml = html.substring(firstHeaderMatch.index);
  }

  const sectionRegex = /<h([2-4])[^>]*>(.*?)<\/h\1>(.*?)(?=<h[2-4]|$)/gis;
  const sections: { heading: string; paragraphs: string[]; keyPoints?: string[] }[] = [];
  let match: RegExpExecArray | null;

  while ((match = sectionRegex.exec(restHtml)) !== null) {
    const heading = match[2].replace(/<[^>]+>/g, "").trim();
    const sectionBody = match[3];

    const paragraphs = [...sectionBody.matchAll(/<p[^>]*>(.*?)<\/p>/gis)]
      .map((m) => m[1].replace(/<[^>]+>/g, "").trim())
      .filter(Boolean);

    const keyPoints = [...sectionBody.matchAll(/<li[^>]*>(.*?)<\/li>/gis)]
      .map((m) => m[1].replace(/<[^>]+>/g, "").trim())
      .filter(Boolean);

    if (heading && (paragraphs.length > 0 || keyPoints.length > 0)) {
      sections.push({
        heading,
        paragraphs: paragraphs.length > 0 ? paragraphs : [""],
        keyPoints: keyPoints.length > 0 ? keyPoints : undefined,
      });
    }
  }

  if (sections.length === 0) {
    const allParagraphs = [...html.matchAll(/<p[^>]*>(.*?)<\/p>/gis)]
      .map((m) => m[1].replace(/<[^>]+>/g, "").trim())
      .filter(Boolean);

    sections.push({
      heading: "Overview & Analysis",
      paragraphs: allParagraphs.length > 0 ? allParagraphs : [summary || ""],
      keyPoints: keyTakeaways && keyTakeaways.length > 0 ? keyTakeaways : undefined,
    });
  } else if (
    keyTakeaways &&
    keyTakeaways.length > 0 &&
    sections[0] &&
    (!sections[0].keyPoints || sections[0].keyPoints.length === 0)
  ) {
    sections[0].keyPoints = keyTakeaways;
  }

  return {
    introduction: intro || summary || "",
    sections,
    conclusion:
      "All installations and engineering proposals by Sky Electrical & Solar include CEC compliance guarantees and upfront STC government rebate deductions. Contact our master electricians for an itemized assessment.",
    renderedHtml: html,
  };
}

/**
 * Maps raw backend ApiBlogPost response to the frontend BlogPost model
 */
export function mapApiBlogToBlogPost(apiBlog: any, isFirst = false): BlogPost {
  let formattedDate = apiBlog.publishDate || "Recent";
  if (!apiBlog.publishDate && (apiBlog.publishedAt || apiBlog.createdAt)) {
    try {
      const d = new Date(apiBlog.publishedAt || apiBlog.createdAt || "");
      if (!isNaN(d.getTime())) {
        formattedDate = d.toLocaleDateString("en-AU", {
          month: "long",
          day: "numeric",
          year: "numeric",
        });
      }
    } catch {
      // keep fallback
    }
  }

  let imageUrl = apiBlog.imageUrl || apiBlog.featuredImage?.url;
  if (!imageUrl) {
    imageUrl = "/assets/banner/banner-13kw-battery.webp";
  }

  const readTimeStr =
    apiBlog.readTime || `${apiBlog.readingTimeMinutes || 5} min read`;

  let tags: string[] = [];
  if (Array.isArray(apiBlog.tags) && apiBlog.tags.length > 0) {
    tags = apiBlog.tags;
  } else if (typeof apiBlog.tags === "string" && apiBlog.tags.trim()) {
    tags = apiBlog.tags.split(/[,\s]+/).filter(Boolean);
  } else if (typeof apiBlog.keywords === "string" && apiBlog.keywords.trim()) {
    tags = apiBlog.keywords.split(",").map((k: string) => k.trim()).filter(Boolean);
  } else if (Array.isArray(apiBlog.seo?.keywords) && apiBlog.seo.keywords.length > 0) {
    tags = apiBlog.seo.keywords;
  } else if (typeof apiBlog.category === "string" && apiBlog.category) {
    tags = [apiBlog.category, "Solar", "Energy Efficiency"];
  } else if (apiBlog.category?.name) {
    tags = [apiBlog.category.name, "Solar", "Energy Efficiency"];
  } else {
    tags = ["Clean Energy", "Solar Rebates"];
  }

  let keyTakeaways: string[] = [];
  if (Array.isArray(apiBlog.keyTakeaways)) {
    keyTakeaways = apiBlog.keyTakeaways;
  } else if (typeof apiBlog.keyTakeaways === "string" && apiBlog.keyTakeaways.trim()) {
    keyTakeaways = apiBlog.keyTakeaways.split(/(?<=\.)\s+/).filter(Boolean);
  }

  const rawContent = apiBlog.content;
  const htmlOrText =
    typeof rawContent === "string"
      ? rawContent
      : rawContent?.renderedHtml || apiBlog.longContent || "";
  const summaryText = apiBlog.excerpt || apiBlog.summary || "";

  let content: BlogPost["content"];
  if (rawContent && typeof rawContent === "object" && Array.isArray(rawContent.sections)) {
    content = rawContent;
  } else if (Array.isArray(rawContent)) {
    content = {
      introduction: summaryText,
      sections: rawContent,
      conclusion:
        "Contact Sky Electrical & Solar for an exact itemized calculation tailored to your address.",
    };
  } else {
    content = parseHtmlToSections(htmlOrText, summaryText, keyTakeaways);
  }

  const categoryName =
    typeof apiBlog.category === "string" && apiBlog.category.trim()
      ? apiBlog.category
      : typeof apiBlog.category === "object" && apiBlog.category?.name
      ? apiBlog.category.name
      : apiBlog.categoryName || "Solar & Electrical";

  return {
    id: String(apiBlog._id || apiBlog.id || Math.random().toString(36).substring(7)),
    slug: apiBlog.slug,
    title: apiBlog.title || "Untitled Article",
    excerpt: summaryText,
    category: categoryName,
    date: formattedDate,
    readTime: readTimeStr,
    author: {
      name:
        typeof apiBlog.author === "string"
          ? apiBlog.author
          : apiBlog.authorName || "Cameron Hughes",
      role: apiBlog.authorRole || "CEC Accredited Master Electrician",
      avatar: "/assets/banner/banner-electrical-technician.webp",
    },
    image: imageUrl,
    featured: isFirst,
    tags,
    keyTakeaways,
    content,
  };
}

/**
 * Maps raw backend ApiBlogPost response to the admin BlogPostRecord model
 */
export function mapApiBlogToBlogPostRecord(apiBlog: any): BlogPostRecord {
  const id = String(apiBlog._id || apiBlog.id || `blog-${Date.now()}`);
  const publicationDate = apiBlog.publishedAt
    ? new Date(apiBlog.publishedAt).toISOString().split("T")[0]
    : new Date().toISOString().split("T")[0];

  const categoryName =
    typeof apiBlog.category === "object" && apiBlog.category?.name
      ? apiBlog.category.name
      : apiBlog.categoryName || "Solar Installation";

  return {
    id,
    _id: apiBlog._id,
    title: apiBlog.title || "",
    slug: apiBlog.slug || "",
    publicationDate,
    readingTime: apiBlog.readingTimeMinutes || 5,
    wordCount: apiBlog.content?.plainText
      ? apiBlog.content.plainText.trim().split(/\s+/).length
      : 500,
    status: (apiBlog.status || "published").toLowerCase() as any,
    scheduledFor: apiBlog.scheduledFor,
    mainImage: {
      url: apiBlog.featuredImage?.url || "/assets/banner/banner-13kw-battery.webp",
      altText: apiBlog.featuredImage?.altText || apiBlog.title || "",
      publicId: apiBlog.featuredImage?.public_id,
    },
    category: categoryName,
    summary: apiBlog.summary || "",
    author: {
      name: apiBlog.authorName || "Cameron Hughes",
      role: apiBlog.authorRole || "CEC Accredited Master Electrician",
    },
    keyTakeaways: Array.isArray(apiBlog.keyTakeaways) ? apiBlog.keyTakeaways : [],
    article_json: apiBlog.content?.proseMirrorJson || {
      type: "doc",
      content: [{ type: "paragraph" }],
    },
    article_html: apiBlog.content?.renderedHtml || "",
    article_text: apiBlog.content?.plainText || "",
    seo: {
      seoTitle: apiBlog.seo?.seoTitle || apiBlog.title || "",
      canonicalUrl:
        apiBlog.seo?.canonicalUrl ||
        `https://skyelectricalandsolar.com.au/blogs/${apiBlog.slug}`,
      keywords: Array.isArray(apiBlog.seo?.keywords) ? apiBlog.seo.keywords : [],
      metaDescription: apiBlog.seo?.metaDescription || apiBlog.summary || "",
      metaRobots: "index, follow",
      openGraph: {
        title: apiBlog.seo?.ogTitle || apiBlog.title || "",
        description: apiBlog.seo?.ogDescription || apiBlog.summary || "",
        image: apiBlog.seo?.ogImage?.url || apiBlog.featuredImage?.url || "",
      },
      schemaJson: "",
    },
    createdAt: apiBlog.createdAt,
    updatedAt: apiBlog.updatedAt,
    views: apiBlog.views ?? apiBlog.viewCount ?? 0,
    viewCount: apiBlog.viewCount ?? apiBlog.views ?? 0,
  };
}

const DRAFT_STORAGE_KEY = "sky_blog_editor_draft";

export const blogService = {
  /**
   * Fetches published blog posts with optional category filter and pagination
   */
  async getPublishedBlogs(params?: {
    category?: string;
    page?: number;
    limit?: number;
    search?: string;
  }): Promise<{ items: BlogPost[]; total: number }> {
    const query = new URLSearchParams();
    if (params?.category && params.category !== "All Articles") {
      query.append("category", params.category);
    }
    if (params?.page) {
      query.append("page", params.page.toString());
    }
    if (params?.limit) {
      query.append("limit", params.limit.toString());
    }
    if (params?.search) {
      query.append("search", params.search);
    }

    const endpoint = `/api/blogs${query.toString() ? `?${query.toString()}` : ""}`;
    const response: ApiResponse<any> = await apiClient<any>(endpoint);

    if (!response.success) {
      throw new Error(response.error || "Failed to fetch blogs from database");
    }

    const rawData = response.data as any;
    let itemsArray: any[] = [];
    let totalCount = 0;

    if (rawData) {
      if (Array.isArray(rawData.items)) {
        itemsArray = rawData.items;
        totalCount = rawData.meta?.total ?? itemsArray.length;
      } else if (rawData.data && Array.isArray(rawData.data.items)) {
        itemsArray = rawData.data.items;
        totalCount = rawData.data.meta?.total ?? itemsArray.length;
      } else if (Array.isArray(rawData)) {
        itemsArray = rawData;
        totalCount = itemsArray.length;
      }
    }

    const items = itemsArray.map((item, index) =>
      mapApiBlogToBlogPost(item, index === 0)
    );

    return {
      items,
      total: totalCount || items.length,
    };
  },

  /**
   * Fetches single blog post detail by its slug from database
   */
  async getBlogBySlug(slug: string): Promise<BlogPost> {
    const endpoint = `/api/blogs/${encodeURIComponent(slug)}`;
    const response: ApiResponse<any> = await apiClient<any>(endpoint);

    if (response.success && response.data) {
      const rawData = response.data as any;
      const postData =
        rawData && typeof rawData === "object" && "title" in rawData
          ? rawData
          : rawData?.data && typeof rawData.data === "object" && "title" in rawData.data
          ? rawData.data
          : null;

      if (postData) {
        return mapApiBlogToBlogPost(postData, false);
      }
    }

    throw new Error(response.error || `Article '${slug}' not found`);
  },

  /**
   * Fetches all active blog categories
   */
  async getCategories(): Promise<ApiCategory[]> {
    const endpoint = "/api/categories";
    const response: ApiResponse<ApiCategory[]> = await apiClient<ApiCategory[]>(endpoint);

    if (!response.success || !response.data) {
      return [];
    }

    const rawData = response.data as unknown as Record<string, unknown>;
    if (Array.isArray(rawData)) {
      return rawData as ApiCategory[];
    }
    if (Array.isArray(rawData?.data)) {
      return rawData.data as ApiCategory[];
    }

    return [];
  },

  /**
   * Admin CMS: Fetches all blog articles (including drafts and archives)
   */
  async getAllBlogs(): Promise<BlogPostRecord[]> {
    try {
      const endpoint = "/api/blogs?limit=100";
      const response: ApiResponse<any> = await apiClient<any>(endpoint);

      if (response.success && response.data) {
        const rawData = response.data as any;
        let items: any[] = [];
        if (Array.isArray(rawData.items)) {
          items = rawData.items;
        } else if (Array.isArray(rawData.data?.items)) {
          items = rawData.data.items;
        } else if (Array.isArray(rawData)) {
          items = rawData;
        }

        if (items.length > 0) {
          return items.map(mapApiBlogToBlogPostRecord);
        }
      }
    } catch (err) {
      console.warn("Failed to fetch blogs from API, using static set:", err);
    }

    return [];
  },

  /**
   * Admin CMS: Fetches single blog by ID or Slug for editing
   */
  async getBlogByIdOrSlug(idOrSlug: string): Promise<BlogPostRecord | null> {
    try {
      const endpoint = `/api/blogs/${encodeURIComponent(idOrSlug)}`;
      const res: ApiResponse<any> = await apiClient<any>(endpoint);
      if (res.success && res.data) {
        const item = res.data.data || res.data;
        return mapApiBlogToBlogPostRecord(item);
      }
    } catch {
      // Fallback
    }

    const all = await this.getAllBlogs();
    return all.find((b) => b.id === idOrSlug || b.slug === idOrSlug) || null;
  },

  /**
   * Admin CMS: Saves or updates a blog post in MongoDB
   */
  async saveBlog(record: BlogPostRecord): Promise<BlogPostRecord> {
    const payload = {
      title: record.title,
      slug: record.slug,
      summary: record.summary,
      categoryName: record.category,
      authorName: record.author.name,
      authorRole: record.author.role,
      readingTimeMinutes: record.readingTime,
      featuredImage: {
        url: record.mainImage.url,
        altText: record.mainImage.altText,
        public_id: record.mainImage.publicId,
      },
      keyTakeaways: record.keyTakeaways,
      tags: record.seo.keywords,
      content: {
        renderedHtml: record.article_html,
        plainText: record.article_text,
        proseMirrorJson: record.article_json,
      },
      seo: {
        seoTitle: record.seo.seoTitle,
        metaDescription: record.seo.metaDescription,
        keywords: record.seo.keywords,
      },
      status: record.status.toUpperCase(),
      publishedAt: record.publicationDate,
    };

    const isExistingMongoId = record._id && /^[0-9a-fA-F]{24}$/.test(record._id);
    const isIdMongoId = record.id && /^[0-9a-fA-F]{24}$/.test(record.id);
    const targetId = isExistingMongoId ? record._id : isIdMongoId ? record.id : null;

    let savedItem: any = null;

    if (targetId) {
      const res = await apiClient<any>(`/api/blogs/${targetId}`, {
        method: "PUT",
        body: JSON.stringify(payload),
      });
      if (res.success && res.data) {
        savedItem = res.data;
      }
    } else {
      const res = await apiClient<any>("/api/blogs", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      if (res.success && res.data) {
        savedItem = res.data;
      }
    }

    // Trigger cross-tab and same-window change events
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("sky:blogs:changed"));
      localStorage.setItem("sky_blogs_sync_trigger", String(Date.now()));
      if ("BroadcastChannel" in window) {
        try {
          const ch = new BroadcastChannel("sky_blogs_sync");
          ch.postMessage({ type: "SYNC", timestamp: Date.now() });
          ch.close();
        } catch {}
      }
    }

    return savedItem ? mapApiBlogToBlogPostRecord(savedItem) : record;
  },

  /**
   * Admin CMS: Deletes a blog post
   */
  async deleteBlog(id: string, _cascade = true): Promise<boolean> {
    try {
      const res = await apiClient<any>(`/api/blogs/${id}`, {
        method: "DELETE",
      });
      if (res.success) {
        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent("sky:blogs:changed"));
          localStorage.setItem("sky_blogs_sync_trigger", String(Date.now()));
        }
        return true;
      }
    } catch (err) {
      console.error("Failed to delete blog:", err);
      throw err;
    }
    return false;
  },

  /**
   * Admin CMS: Lightweight check for database changes
   */
  async getSyncStatus(): Promise<{ versionHash: string; count: number; lastModified: string }> {
    try {
      const res = await apiClient<any>("/api/blogs?limit=1");
      const total = res.data?.meta?.total || 0;
      const latest = res.data?.items?.[0]?.updatedAt || "";
      return {
        versionHash: `v_${total}_${latest}`,
        count: total,
        lastModified: latest,
      };
    } catch {
      return {
        versionHash: `v_local_${Date.now()}`,
        count: 0,
        lastModified: new Date().toISOString(),
      };
    }
  },

  /**
   * Admin CMS: Autosave draft to local storage
   */
  async getEditorDraft(): Promise<Partial<BlogPostRecord> | null> {
    if (typeof window === "undefined") return null;
    const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  },

  async saveEditorDraft(draft: Partial<BlogPostRecord>): Promise<void> {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
    } catch {}
  },

  async clearEditorDraft(): Promise<void> {
    if (typeof window === "undefined") return;
    localStorage.removeItem(DRAFT_STORAGE_KEY);
  },

  /**
   * Admin CMS: Uploads an image using Cloudinary
   */
  async uploadImage(
    file: File,
    options?: {
      folder?: string;
      altText?: string;
      onProgress?: (pct: number) => void;
    }
  ): Promise<{
    url: string;
    publicId?: string;
    id?: string;
    name?: string;
    size?: number;
  }> {
    const res = await cloudinaryService.uploadImage(file, options?.onProgress);
    return {
      url: res.url,
      publicId: res.public_id,
      id: res.public_id,
      name: file.name,
      size: file.size,
    };
  },
};

export default blogService;
