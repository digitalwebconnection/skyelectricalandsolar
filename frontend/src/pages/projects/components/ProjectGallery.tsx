import { useMemo } from "react";
import { Expand } from "lucide-react";
import { GradientCarousel } from "./GradientCarousel";
import type { ProjectImage, ProjectItem } from "../data/projectsData";

interface ProjectGalleryProps {
  projects: ProjectItem[];
  onOpenLightbox: (images: ProjectImage[], index: number) => void;
  onSelectReview?: (project: ProjectItem) => void;
}

export function ProjectGallery({ projects, onOpenLightbox }: ProjectGalleryProps) {
  const allImages = useMemo<ProjectImage[]>(() => projects.flatMap((p) => p.gallery), [projects]);

  return (
    <section className="py-14 lg:py-14 bg-[#faf8f5] overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h2 className="text-2xl sm:text-4xl font-serif font-black text-slate-900 tracking-tight">
            Installation Gallery
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            Browse our 3D installation showcase or click any photo below to open full screen.
          </p>
        </div>

        {/* 3D Gradient Carousel */}
        <GradientCarousel
          images={allImages}
          onCardClick={(idx) => onOpenLightbox(allImages, idx)}
        />

      </div>
    </section>
  );
}

export default ProjectGallery;
