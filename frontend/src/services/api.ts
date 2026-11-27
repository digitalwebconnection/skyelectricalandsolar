export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export const API_BASE_URL =
  import.meta.env.VITE_API_URL !== undefined && import.meta.env.VITE_API_URL !== ""
    ? import.meta.env.VITE_API_URL
    : typeof window !== "undefined" &&
      window.location.hostname !== "localhost" &&
      window.location.hostname !== "127.0.0.1"
      ? `${window.location.protocol}//${window.location.hostname}:5000`
      : import.meta.env.DEV
        ? "http://localhost:5000"
        : "";

const TOKEN_KEYS = ["sky_admin_token"];
const USER_KEY = "sky_admin_user";

export function getAdminToken(): string | null {
  if (typeof window === "undefined") return null;
  for (const key of TOKEN_KEYS) {
    const val = localStorage.getItem(key);
    if (val) return val;
  }
  return null;
}

export function getStoredAdminUser(): any {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function setAdminAuth(token: string, admin: any) {
  if (typeof window === "undefined") return;
  localStorage.setItem("sky_admin_token", token);
  if (admin) {
    localStorage.setItem(USER_KEY, JSON.stringify(admin));
  }
}

function clearAdminAuth() {
  if (typeof window === "undefined") return;
  localStorage.removeItem("sunny_admin_token");
  localStorage.removeItem("sky_admin_token");
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem("sunny_admin_user");
  localStorage.removeItem("sunny_admin_stats_v2");
  localStorage.removeItem("sunny_admin_blogs_v2");
  localStorage.removeItem("admin_sidebar_open");
  localStorage.removeItem("sky_blogs_sync_trigger");
  localStorage.removeItem("sky_blog_draft_v1");
}

async function adminRequest<T = any>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const url = endpoint.startsWith("http") ? endpoint : `${API_BASE_URL}${endpoint}`;
  const token = getAdminToken();

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers as Record<string, string> | undefined),
  };

  const response = await fetch(url, {
    ...options,
    headers,
  });

  const json = await response.json().catch(() => ({}));

  if (!response.ok || json.success === false) {
    const error: any = new Error(
      json.message || json.error || `Request failed with status ${response.status}`,
    );
    error.status = response.status;
    throw error;
  }

  return json as T;
}

export const api = {
  async login(credentials: { email: string; password: string }) {
    const res = await adminRequest<{ success: boolean; token: string; admin: any }>(
      "/api/admin/login",
      {
        method: "POST",
        body: JSON.stringify(credentials),
      },
    );
    if (res.token) {
      setAdminAuth(res.token, res.admin);
    }
    return res;
  },

  logout() {
    clearAdminAuth();
  },

  getStats() {
    return adminRequest<{ success: boolean; stats: any }>("/api/admin/stats");
  },

  // Blogs Admin
  getAllAdminBlogs() {
    return adminRequest<{ success: boolean; data: any[] }>("/api/blogs/admin/all");
  },

  createBlog(payload: any) {
    return adminRequest<{ success: boolean; data: any }>("/api/blogs", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  updateBlog(id: string, payload: any) {
    return adminRequest<{ success: boolean; data: any }>(`/api/blogs/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  },

  deleteBlog(id: string) {
    return adminRequest<{ success: boolean; message?: string }>(`/api/blogs/${id}`, {
      method: "DELETE",
    });
  },

  togglePublishBlog(id: string) {
    return adminRequest<{ success: boolean; data: any; isPublished: boolean }>(
      `/api/blogs/${id}/publish`,
      {
        method: "PATCH",
      },
    );
  },

  restoreBlog(id: string) {
    return adminRequest<{ success: boolean; data: any }>(`/api/blogs/${id}/restore`, {
      method: "PATCH",
    });
  },

  // Knowledge Admin
  getAllAdminKnowledge() {
    return adminRequest<{ success: boolean; data: any[] }>("/api/knowledge/admin/all");
  },

  createKnowledge(payload: any) {
    return adminRequest<{ success: boolean; data: any }>("/api/knowledge", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  updateKnowledge(id: string, payload: any) {
    return adminRequest<{ success: boolean; data: any }>(`/api/knowledge/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  },

  deleteKnowledge(id: string) {
    return adminRequest<{ success: boolean; message?: string }>(`/api/knowledge/${id}`, {
      method: "DELETE",
    });
  },

  togglePublishKnowledge(id: string) {
    return adminRequest<{ success: boolean; data: any; isPublished: boolean }>(
      `/api/knowledge/${id}/publish`,
      {
        method: "PATCH",
      },
    );
  },

  restoreKnowledge(id: string) {
    return adminRequest<{ success: boolean; data: any }>(`/api/knowledge/${id}/restore`, {
      method: "PATCH",
    });
  },

  // Cloudinary Upload
  uploadImage(image: string, folder = "sunny-solar") {
    return adminRequest<{ success: boolean; url: string; public_id?: string }>("/api/upload", {
      method: "POST",
      body: JSON.stringify({ image, folder }),
    });
  },
};

let cachedPublicGeo: { ip?: string; countryCode?: string; region?: string } | null = null;

if (
  typeof window !== "undefined" &&
  (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1")
) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 1500);
  fetch("https://ipapi.co/json/", { signal: controller.signal })
    .then((r) => (r.ok ? r.json() : null))
    .then((data) => {
      if (data && data.country_code) {
        cachedPublicGeo = {
          ip: data.ip,
          countryCode: String(data.country_code).toUpperCase(),
          region: data.region || "",
        };
      }
    })
    .catch(() => {})
    .finally(() => clearTimeout(timer));
}

export async function apiClient<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<ApiResponse<T>> {
  const url = endpoint.startsWith("http") ? endpoint : `${API_BASE_URL}${endpoint}`;

  const token = getAdminToken();
  const authHeaders: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};

  const clientTimezone =
    typeof Intl !== "undefined"
      ? Intl.DateTimeFormat().resolvedOptions().timeZone || ""
      : "";
  const clientLocale =
    typeof navigator !== "undefined" ? navigator.language || "" : "";

  const defaultHeaders: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json",
    ...(cachedPublicGeo?.countryCode
      ? { "x-client-country": cachedPublicGeo.countryCode }
      : {}),
    ...(cachedPublicGeo?.ip ? { "x-client-ip": cachedPublicGeo.ip } : {}),
    ...(clientTimezone ? { "x-client-timezone": clientTimezone } : {}),
    ...(clientLocale ? { "x-client-locale": clientLocale } : {}),
    ...authHeaders,
  };

  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        ...defaultHeaders,
        ...options.headers,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return {
        success: false,
        error: errorData.message || `Request failed with status ${response.status}`,
      };
    }

    const json = await response.json().catch(() => ({}));

    // If server already responds with standard { success, data, message } structure
    if (json && typeof json === "object" && "success" in json && "data" in json) {
      return {
        success: Boolean(json.success),
        data: json.data as T,
        message: json.message,
        error: json.error,
      };
    }

    return {
      success: true,
      data: json as T,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Network error occurred";
    return {
      success: false,
      error: message,
    };
  }
}

export default apiClient;
