import { useState, useEffect, useCallback, useRef } from "react";
import { ChevronLeft, ChevronRight, Expand } from "lucide-react";
import type { ProjectImage } from "../data/projectsData";

interface GradientCarouselProps {
  images: ProjectImage[];
  onCardClick?: (index: number) => void;
}

const TINT_GRADIENTS = [
  "from-orange-500/25 via-amber-500/15 to-[#071d32]/10",
  "from-sky-500/25 via-cyan-500/15 to-[#071d32]/10",
  "from-emerald-500/25 via-teal-500/15 to-[#071d32]/10",
  "from-amber-500/25 via-yellow-500/15 to-[#071d32]/10",
  "from-indigo-500/25 via-blue-500/15 to-[#071d32]/10",
];

export function GradientCarousel({ images, onCardClick }: GradientCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const count = images.length;

  const handlePrev = useCallback(() => {
    if (count === 0) return;
    setActiveIndex((prev) => (prev - 1 + count) % count);
  }, [count]);

  const handleNext = useCallback(() => {
    if (count === 0) return;
    setActiveIndex((prev) => (prev + 1) % count);
  }, [count]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") handlePrev();
      if (e.key === "ArrowRight") handleNext();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handlePrev, handleNext]);

  useEffect(() => {
    if (count <= 1 || isPaused) return;
    const timer = setInterval(handleNext, 3500);
    return () => clearInterval(timer);
  }, [count, isPaused, handleNext]);

  if (count === 0) return null;

  const activeTint = TINT_GRADIENTS[activeIndex % TINT_GRADIENTS.length];

  return (
    <div
      className={`relative  transition-colors duration-500 overflow-hidden`}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const diff = touchStartX.current - (e.changedTouches[0]?.clientX ?? touchStartX.current);
        if (Math.abs(diff) > 40) {
          if (diff > 0) handleNext();
          else handlePrev();
        }
        touchStartX.current = null;
      }}
    >
      {/* 3D Perspective Stage */}
      <div className="relative h-80 sm:h-112 flex items-center justify-center perspective-distant">
        {images.map((img, idx) => {
          let offset = idx - activeIndex;
          if (offset > count / 2) offset -= count;
          if (offset < -count / 2) offset += count;

          const absOffset = Math.abs(offset);
          if (absOffset > 2) return null;

          const isCenter = offset === 0;
          const translateX = offset * 52;
          const translateZ = -absOffset * 120;
          const rotateY = offset * -14;
          const scale = isCenter ? 1 : Math.max(0.75, 1 - absOffset * 0.14);
          const opacity = isCenter ? 1 : Math.max(0.45, 1 - absOffset * 0.28);

          return (
            <button
              key={`${img.url}-${idx}`}
              type="button"
              onClick={() => {
                if (isCenter) {
                  onCardClick?.(idx);
                } else {
                  setActiveIndex(idx);
                }
              }}
              aria-label={isCenter ? `Open ${img.alt}` : `Focus ${img.alt}`}
              style={{
                transform: `translateX(${translateX}%) translateZ(${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                opacity,
                zIndex: 10 - absOffset,
              }}
              className="group absolute w-64 sm:w-110 aspect-square rounded-xl overflow-hidden border-2 border-white shadow-2xl transition-all duration-500 ease-out cursor-pointer focus:outline-none focus:ring-2 focus:ring-orange-500 bg-slate-900"
            >
              <img
                src={img.url}
                alt={img.alt}
                loading="lazy"
                className="w-full h-full object-cover"
              />
              {isCenter && (
                <div className="absolute inset-0 bg-slate-950/0 group-hover:bg-slate-950/25 transition-colors flex items-center justify-center">
                  <span className="opacity-0 group-hover:opacity-100 transition-opacity p-2.5 rounded-full bg-white/90 text-slate-900 shadow-md">
                    <Expand className="h-4 w-4" />
                  </span>
                </div>
              )}
            </button>
          );
        })}
      </div>

     
    </div>
  );
}

export default GradientCarousel;
