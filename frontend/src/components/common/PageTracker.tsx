import { useEffect, useRef } from "react";
import { useNavigation } from "@/context";
import { analyticsClient } from "@/services/analytics.service";

/**
 * Automatically captures real page views and visitor engagement on public pages.
 * Excludes internal admin routes (/admin/*).
 */
export function PageTracker() {
  const { currentPath } = useNavigation();
  const startTimeRef = useRef<number>(Date.now());
  const lastPathRef = useRef<string>(currentPath);

  useEffect(() => {
    // 1. Do not track internal admin dashboards
    if (currentPath.startsWith("/admin")) {
      lastPathRef.current = currentPath;
      return;
    }

    // 1b. Respect cookie consent before creating IDs or tracking
    try {
      const consentRaw = localStorage.getItem("sky_cookie_consent");
      const consent = consentRaw ? JSON.parse(consentRaw) : null;
      if (!consent || consent.analytics !== true) {
        localStorage.removeItem("sky_visitor_id");
        sessionStorage.removeItem("sky_session_id");
        return;
      }
    } catch {
      return;
    }

    // 2. Ensure persistent visitorId in localStorage
    let visitorId = "";
    try {
      visitorId = localStorage.getItem("sky_visitor_id") || "";
      if (!visitorId) {
        visitorId = `v_${Math.random().toString(36).substring(2, 11)}_${Date.now().toString(36)}`;
        localStorage.setItem("sky_visitor_id", visitorId);
      }
    } catch {
      visitorId = `v_${Math.random().toString(36).substring(2, 11)}`;
    }

    // 3. Ensure per-session sessionId in sessionStorage
    let sessionId = "";
    try {
      sessionId = sessionStorage.getItem("sky_session_id") || "";
      if (!sessionId) {
        sessionId = `s_${Math.random().toString(36).substring(2, 11)}_${Date.now().toString(36)}`;
        sessionStorage.setItem("sky_session_id", sessionId);
      }
    } catch {
      sessionId = `s_${Math.random().toString(36).substring(2, 11)}`;
    }

    // 4. Send Page View Beacon to MongoDB
    analyticsClient.trackPage({
      visitorId,
      sessionId,
      pagePath: currentPath,
      pageTitle: document.title || "Sky Electrical & Solar",
      referrer: document.referrer || "",
      eventType: "PAGE_VIEW",
    });

    startTimeRef.current = Date.now();
    lastPathRef.current = currentPath;

    // 5. When leaving page, record engagement seconds if >= 2s
    return () => {
      const elapsedSeconds = Math.round((Date.now() - startTimeRef.current) / 1000);
      if (elapsedSeconds >= 2 && !currentPath.startsWith("/admin")) {
        analyticsClient.trackPage({
          visitorId,
          sessionId,
          pagePath: currentPath,
          pageTitle: document.title,
          duration: elapsedSeconds,
          eventType: "ENGAGEMENT",
        });
      }
    };
  }, [currentPath]);

  return null;
}

export default PageTracker;
