import { motion } from "motion/react";
import { ArrowDown, ShieldCheck, Sparkles, Star, Zap } from "lucide-react";
import { useInquiryModal } from "../../../context";
import { PROJECTS_HERO_BG } from "../data/projectsData";

const HERO_MAIN_BG = "/assets/projects/batch2/WhatsApp Image 2026-11-26 at 10.37.28 AM.jpeg";
const COLLAGE_IMG_1 = "/assets/projects/batch1/WhatsApp Image 2026-11-26 at 10.40.05 AM.jpeg";
const COLLAGE_IMG_2 = "/assets/projects/batch2/WhatsApp Image 2026-11-26 at 10.37.26 AM.jpeg";

export function ProjectsHero() {
  const { openInquiryModal } = useInquiryModal();

  const scrollToGallery = () => {
    const el = document.getElementById("installation-gallery");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <section className="relative bg-[#000000] text-white overflow-hidden pt-18 pb-8 lg:pt-16 lg:pb-14">
      {/* Subtle Background Texture & Gradient */}
      <div className="absolute inset-0 z-0">
        <img
          src={HERO_MAIN_BG}
          alt="Sky Electrical & Solar rooftop installation"
          className="w-full h-full object-cover opacity-25"
        />
      </div>

      {/* Ambient Glow */}
      <div className="pointer-events-none absolute -top-24 right-0 w-120 h-120 bg-orange-500/15 rounded-full blur-3xl z-0" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left: Editorial Copy & Actions */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7 space-y-6"
          >
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-[1.08]">
              Real Installations.{" "}
              <span className="bg-linear-to-r from-amber-400 via-orange-400 to-orange-500 bg-clip-text text-transparent">
                Proven Solar
              </span>{" "}
              Performance.
            </h1>

            <p className="text-sm sm:text-base lg:text-lg text-slate-300 leading-relaxed max-w-xl">
              From residential rooftop solar and whole-home battery storage to commercial arrays and
              smart EV chargers — see the workmanship our master electricians deliver every day.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <button
                type="button"
                onClick={() => openInquiryModal()}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-linear-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-black text-xs sm:text-sm shadow-lg shadow-orange-500/25 transition-all cursor-pointer"
              >
                <Sparkles className="h-4 w-4" />
                <span>Get Free Solar Quote</span>
              </button>

              <button
                type="button"
                onClick={scrollToGallery}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold text-xs sm:text-sm transition-colors cursor-pointer"
              >
                <span>Explore Gallery</span>
                <ArrowDown className="h-4 w-4 text-orange-400" />
              </button>
            </div>
          </motion.div>

          {/* Right: Layered Photo Collage */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 relative"
          >
            <div className="relative mx-auto max-w-md lg:max-w-none">
              {/* Main Framed Image */}
              <div className="relative rounded-xl overflow-hidden border-2 border-white/15 shadow-2xl aspect-4/3 bg-slate-900">
                <img
                  src={COLLAGE_IMG_1}
                  alt="Completed residential rooftop solar installation"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-linear-to-t from-[#071d32]/60 via-transparent to-transparent" />
              </div>

              {/* Overlapping Secondary Image */}
              <div className="hidden sm:block absolute -bottom-6 -left-10 w-44 aspect-4/3 rounded-xl overflow-hidden border-2 border-white shadow-2xl bg-slate-900">
                <img
                  src={COLLAGE_IMG_2}
                  alt="Clean solar inverter and battery installation"
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Floating Badge */}
              <div className="absolute -top-4 -right-3 sm:-right-8 bg-white text-slate-900 rounded-xl px-3.5 py-2.5 shadow-xl border border-slate-100 flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center shrink-0">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-xs font-black leading-tight flex items-center gap-1">
                    <span>Tier-1 Quality</span>
                    <Star className="h-3 w-3 text-amber-400 fill-amber-400" />
                  </div>
                  <div className="text-[10px] text-slate-500 font-medium">AS/NZS Compliant</div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

export default ProjectsHero;
