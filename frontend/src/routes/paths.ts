export const ROUTES = {
  HOME: "/",
  ABOUT: "/about-us",
  SERVICES: "/services",
  SERVICE_DETAIL: (slug: string) => `/services/${slug}`,
  BLOGS: "/blogs",
  BLOG_DETAIL: (slug: string) => `/blogs/${slug}`,
  PROJECTS: "/projects",
  CONTACT: "/contact-us",
  PRIVACY: "/privacy-policy",
  TERMS: "/terms-conditions",
  ADMIN: "/admin",
  ADMIN_LOGIN: "/admin/login",
  ADMIN_OVERVIEW: "/admin/overview",
  ADMIN_ANALYTICS: "/admin/analytics",
  ADMIN_BLOGS: "/admin/blogs",
  ADMIN_BLOG_CREATE: "/admin/blogs/create",
  ADMIN_BLOG_EDIT: (id: string) => `/admin/blogs/edit/${id}`,
} as const;

export default ROUTES;
