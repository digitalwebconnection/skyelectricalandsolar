export type BlogCmsCategory =
  | "Solar Installation"
  | "Battery Storage"
  | "Commercial Solar"
  | "EV Charging"
  | "Electrical Maintenance"
  | "Industry News";

export const BLOG_CMS_CATEGORIES: BlogCmsCategory[] = [
  "Solar Installation",
  "Battery Storage",
  "Commercial Solar",
  "EV Charging",
  "Electrical Maintenance",
  "Industry News",
];

export type BlogEditorTabId = "basic" | "editor" | "seo";

export interface BlogImageInfo {
  url: string;
  altText: string;
  publicId?: string;
  storageId?: string;
  fileName?: string;
  fileSize?: number;
}

export interface BlogAuthorInfo {
  name: string;
  role: string;
  avatarUrl?: string;
}

export interface BlogOpenGraphInfo {
  title: string;
  description: string;
  image: string;
}

export interface BlogSeoInfo {
  seoTitle: string;
  canonicalUrl: string;
  keywords: string[];
  metaDescription: string;
  metaRobots: string;
  openGraph: BlogOpenGraphInfo;
  schemaJson: string;
}

export interface BlogPostRecord {
  id: string;
  _id?: string;
  title: string;
  slug: string;
  publicationDate: string;
  readingTime: number;
  wordCount: number;
  status: "draft" | "scheduled" | "published" | "archived";
  scheduledFor?: string;
  mainImage: BlogImageInfo;
  category: string;
  summary: string;
  author: BlogAuthorInfo;
  keyTakeaways: string[];
  article_json: any;
  article_html: string;
  article_text: string;
  seo: BlogSeoInfo;
  createdAt?: string;
  updatedAt?: string;
  views?: number;
  viewCount?: number;
}
