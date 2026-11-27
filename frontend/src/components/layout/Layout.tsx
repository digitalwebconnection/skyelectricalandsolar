import type { ReactNode } from "react";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { ScrollToTop, WhatsAppButton } from "../common";
import { useNavigation } from "../../context";
import { usePageTracker } from "../../hooks/usePageTracker";

export interface LayoutProps {
  children?: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { currentPath } = useNavigation();
  usePageTracker();
  const isAdminRoute = currentPath.startsWith("/admin");

  if (isAdminRoute) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] text-slate-900 antialiased selection:bg-orange-500/20 selection:text-orange-600">
        <ScrollToTop />
        <main className="flex-1 relative flex flex-col">{children}</main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900 selection:bg-orange-500/20 selection:text-orange-600 antialiased">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-100 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-orange-600 focus:text-white focus:font-bold focus:shadow-lg"
      >
        Skip to main content
      </a>
      <ScrollToTop />
      <Header />
      <main id="main-content" className="flex-1 min-h-screen relative flex flex-col bg-white">{children}</main>
      <Footer />
      <WhatsAppButton />
    </div>
  );
}

export default Layout;
