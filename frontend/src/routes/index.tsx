import { lazy, Suspense, useEffect } from "react";
import { motion } from "motion/react";
import { useNavigation } from "../context";
import { siteConfig } from "../config/site";
import { SERVICES_DATA } from "../pages/services/data/servicesData";
import WebsiteLoader from "@/components/common/WebsiteLoader";

// Lazy load public pages
const HomePage = lazy(() => import("../pages/home/HomePage"));
const AboutPage = lazy(() => import("../pages/about/AboutPage"));
const ProjectsPage = lazy(() => import("../pages/projects/ProjectsPage"));
const ContactPage = lazy(() => import("../pages/contact/ContactPage"));
const BlogsPage = lazy(() => import("../pages/blogs/BlogsPage"));
const BlogDetailPage = lazy(() => import("../pages/blogs/BlogDetailPage"));
const ServicesPage = lazy(() => import("../pages/services/ServicesPage"));
const ServiceDetailPage = lazy(() => import("../pages/services/ServiceDetailPage"));
const PrivacyPolicyPage = lazy(() => import("../pages/legal/PrivacyPolicyPage"));
const TermsConditionsPage = lazy(() => import("../pages/legal/TermsConditionsPage"));
const NotFoundPage = lazy(() => import("../pages/NotFoundPage"));

// Lazy load admin portal
const AdminPage = lazy(() =>
  import("@/pages/Admin/AdminPage").then((m) => ({
    default: m.AdminPage,
  }))
);

export function AppRouter() {
  const { currentPath, navigate } = useNavigation();

  useEffect(() => {
    if (currentPath === "/specials" || currentPath.startsWith("/specials/")) {
      navigate("/projects");
    }
  }, [currentPath, navigate]);

  // Match Admin Routes
  const isAdmin = currentPath.startsWith("/admin");
  const isAdminLogin = currentPath === "/admin" || currentPath === "/admin/login";
  const isAdminOverview =
    currentPath === "/admin/overview" || currentPath === "/admin/analytics";
  const isAdminBlogCreate =
    currentPath === "/admin/blogs/create" || currentPath === "/admin/blogs/new";
  const isAdminBlogEdit = currentPath.startsWith("/admin/blogs/edit/");
  const isAdminBlogs =
    !isAdminBlogCreate &&
    !isAdminBlogEdit &&
    (currentPath === "/admin/blogs" || currentPath.startsWith("/admin/blogs"));

  // Match Public Routes
  const isAbout =
    !isAdmin &&
    (currentPath === "/about-us" ||
      currentPath === "/about" ||
      currentPath.includes("about"));
  const isProjects =
    !isAdmin &&
    (currentPath === "/projects" ||
      currentPath.startsWith("/projects/") ||
      currentPath === "/specials");
  const isHome =
    !isAdmin &&
    (currentPath === "/" || currentPath === "") &&
    !isProjects &&
    !isAbout;
  const isContact = !isAdmin && currentPath.includes("contact");
  const isServiceDetail =
    !isAdmin &&
    (currentPath.startsWith("/services/") ||
      (currentPath.startsWith("/service/") && currentPath !== "/service"));
  const isServices =
    !isAdmin &&
    !isServiceDetail &&
    (currentPath === "/services" ||
      currentPath === "/service" ||
      currentPath.startsWith("/services") ||
      currentPath.startsWith("/service"));
  const isBlogDetail =
    !isAdmin &&
    (currentPath.startsWith("/blogs/") ||
      (currentPath.startsWith("/blog/") && currentPath !== "/blog"));
  const isBlogs = !isAdmin && !isBlogDetail && currentPath.includes("blog");
  const isPrivacy = !isAdmin && currentPath.includes("privacy");
  const isTerms = !isAdmin && currentPath.includes("terms");

  // Extract public slugs
  const blogSlug = isBlogDetail
    ? currentPath.replace(/^\/(blogs|blog)\//, "").split("/")[0].split("?")[0]
    : "";
  const serviceSlug = isServiceDetail
    ? currentPath.replace(/^\/(services|service)\//, "").split("/")[0].split("?")[0]
    : "";

  useEffect(() => {
    if (isAdminLogin) {
      document.title = `Admin Portal Login | ${siteConfig.name}`;
    } else if (isAdminOverview) {
      document.title = `Operations Overview & Analytics | ${siteConfig.name} Admin`;
    } else if (isAdminBlogs) {
      document.title = `Blog CMS & Articles Catalog | ${siteConfig.name} Admin`;
    } else if (isAdminBlogCreate || isAdminBlogEdit) {
      document.title = `Article Editor | ${siteConfig.name} Admin`;
    } else if (isAbout) {
      document.title = `About Us | ${siteConfig.name} - Clean Energy Engineering`;
    } else if (isProjects) {
      document.title = `Our Projects | ${siteConfig.name} - Solar & Electrical Installations`;
    } else if (isHome) {
      document.title = siteConfig.title;
    } else if (isContact) {
      document.title = `Contact Us | ${siteConfig.name} - WA, NSW & QLD Energy Hubs`;
    } else if (isServiceDetail) {
      const activeService = SERVICES_DATA.find(
        (s) =>
          s.slug.toLowerCase() === serviceSlug.toLowerCase() ||
          s.id.toLowerCase() === serviceSlug.toLowerCase()
      );
      document.title = activeService
        ? `${activeService.title} | ${siteConfig.name}`
        : `Electrical & Solar Service | ${siteConfig.name}`;
    } else if (isServices) {
      document.title = `Services | ${siteConfig.name} - Solar, Battery, EV & Electrical`;
    } else if (isBlogDetail) {
      document.title = `Clean Energy Guide | ${siteConfig.name}`;
    } else if (isBlogs) {
      document.title = `Clean Energy Insights & Blogs | ${siteConfig.name}`;
    } else if (isPrivacy) {
      document.title = `Privacy Policy | ${siteConfig.name} - APPs Compliant`;
    } else if (isTerms) {
      document.title = `Terms & Conditions | ${siteConfig.name} - CEC Standards`;
    } else {
      document.title = `404 Not Found | ${siteConfig.name}`;
    }
  }, [
    isAdmin,
    isAdminLogin,
    isAdminOverview,
    isAdminBlogs,
    isAdminBlogCreate,
    isAdminBlogEdit,
    isAbout,
    isProjects,
    isHome,
    isContact,
    isServiceDetail,
    isServices,
    isBlogDetail,
    isBlogs,
    isPrivacy,
    isTerms,
    serviceSlug,
    blogSlug,
  ]);

  return (
    <Suspense fallback={<WebsiteLoader minDuration={1000} />}>
      <motion.div
        key={currentPath}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="w-full"
      >
        {/* Admin Portal Routing */}
        {isAdmin ? (
          <AdminPage />
        ) : /* Public Website Routing */
        isAbout ? (
          <AboutPage />
        ) : isProjects ? (
          <ProjectsPage />
        ) : isHome ? (
          <HomePage />
        ) : isContact ? (
          <ContactPage />
        ) : isServiceDetail ? (
          <ServiceDetailPage slug={serviceSlug} />
        ) : isServices ? (
          <ServicesPage />
        ) : isBlogDetail ? (
          <BlogDetailPage slug={blogSlug} />
        ) : isBlogs ? (
          <BlogsPage />
        ) : isPrivacy ? (
          <PrivacyPolicyPage />
        ) : isTerms ? (
          <TermsConditionsPage />
        ) : (
          <NotFoundPage />
        )}
      </motion.div>
    </Suspense>
  );
}

export default AppRouter;
