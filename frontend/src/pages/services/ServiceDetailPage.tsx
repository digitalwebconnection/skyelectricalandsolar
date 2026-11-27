import { useState, useEffect } from "react";
import { ArrowLeft, BookOpen, Loader2 } from "lucide-react";
import { SERVICES_DATA, type ServiceItem } from "./data/servicesData";
import { serviceService } from "../../services/service.service";
import { useNavigation } from "../../context";
import {
  ServiceDetailHero,
  ServiceBenefitsSection,
  ServiceProcessSection,
  ServiceWhyChooseSection,
  ServiceDeepDiveSection,
  ServiceRecentInstallationsSection,
} from "./detail";

interface ServiceDetailPageProps {
  slug: string;
}

export function ServiceDetailPage({ slug }: ServiceDetailPageProps) {
  const { navigate } = useNavigation();
  const [service, setService] = useState<ServiceItem | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Normalize slug
  const cleanSlug = slug.replace(/\/$/, "").toLowerCase();

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);
    setError(null);
    window.scrollTo({ top: 0, behavior: "instant" });

    serviceService
      .getServiceBySlug(cleanSlug)
      .then((data) => {
        if (!isMounted) return;
        setService(data);
      })
      .catch((err) => {
        if (!isMounted) return;
        // Fallback to local data if API is starting or offline
        const fallback = SERVICES_DATA.find(
          (s) => s.slug.toLowerCase() === cleanSlug || s.id.toLowerCase() === cleanSlug
        );
        if (fallback) {
          setService(fallback);
        } else {
          setError(err instanceof Error ? err.message : "Service not found");
        }
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [cleanSlug]);

  if (isLoading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 py-24 bg-[#faf8f5] text-center">
        <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mb-4">
          <Loader2 className="h-8 w-8 text-amber-500 animate-spin" />
        </div>
        <h2 className="text-xl font-black text-slate-900 tracking-tight">
          Loading Electrical Specifications...
        </h2>
        <p className="text-xs text-slate-500 mt-1 max-w-sm">
          Retrieving CEC accredited installation standards and system packages.
        </p>
      </div>
    );
  }

  // Fallback if service not found
  if (!service) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 py-24 bg-[#faf8f5] text-center">
        <div className="h-16 w-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mb-4">
          <BookOpen className="h-8 w-8" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 mb-2">Service Not Found</h1>
        <p className="text-slate-600 text-sm max-w-md mb-8">
          {error || "The electrical or solar service you are looking for may have been moved or updated."}
        </p>
        <button
          type="button"
          onClick={() => navigate("/services")}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-900 text-white font-bold text-xs hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Return to All Services</span>
        </button>
      </div>
    );
  }

  return (
    <article className="w-full bg-[#faf8f5]">
      {/* 1. Hero Section with Image */}
      <ServiceDetailHero service={service} />

      {/* 2. Benefits of Installing Solar / Service */}
      <ServiceBenefitsSection service={service} />

      {/* 3. Our Solar Installation Process / Service Process */}
      <ServiceProcessSection service={service} />

      {/* 4. Why Choose Sky Electrical & Solar? */}
      <ServiceWhyChooseSection service={service} />

      {/* 5. Solar Installation / System Packages & Specifications */}
      <ServiceDeepDiveSection service={service} />

      {/* 6. Recent Installations Showcase */}
      <ServiceRecentInstallationsSection service={service} />
    </article>
  );
}

export default ServiceDetailPage;
