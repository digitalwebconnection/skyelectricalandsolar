import { useState, useCallback } from "react";
import { PROJECTS_DATA, type ProjectImage, type ProjectItem } from "./data/projectsData";
import { ProjectsHero } from "./components/ProjectsHero";
import { ProjectGallery } from "./components/ProjectGallery";
import { Lightbox } from "./components/Lightbox";
import { ReviewModal } from "./components/ReviewModal";
import { ServicesCtaSection } from "../services/components/ServicesCtaSection";
import { FaqSection } from "../home/components/FaqSection";

export function ProjectsPage() {
  const [lightboxState, setLightboxState] = useState<{
    isOpen: boolean;
    images: ProjectImage[];
    index: number;
  }>({
    isOpen: false,
    images: [],
    index: 0,
  });

  const [activeReviewProject, setActiveReviewProject] = useState<ProjectItem | null>(null);

  const handleOpenLightbox = useCallback((images: ProjectImage[], index: number) => {
    setLightboxState({ isOpen: true, images, index });
  }, []);

  const handleCloseLightbox = useCallback(() => {
    setLightboxState((prev) => ({ ...prev, isOpen: false }));
  }, []);

  const handlePrevImage = useCallback(() => {
    setLightboxState((prev) => ({
      ...prev,
      index: prev.images.length > 0 ? (prev.index - 1 + prev.images.length) % prev.images.length : 0,
    }));
  }, []);

  const handleNextImage = useCallback(() => {
    setLightboxState((prev) => ({
      ...prev,
      index: prev.images.length > 0 ? (prev.index + 1) % prev.images.length : 0,
    }));
  }, []);

  return (
    <div className="flex flex-col w-full min-h-screen bg-[#faf8f5]">
      <ProjectsHero />

      <ProjectGallery
        projects={PROJECTS_DATA}
        onOpenLightbox={handleOpenLightbox}
        onSelectReview={setActiveReviewProject}
      />

      <ServicesCtaSection />
      <FaqSection />

      <Lightbox
        images={lightboxState.images}
        currentIndex={lightboxState.index}
        isOpen={lightboxState.isOpen}
        onClose={handleCloseLightbox}
        onPrev={handlePrevImage}
        onNext={handleNextImage}
      />

      <ReviewModal
        project={activeReviewProject}
        onClose={() => setActiveReviewProject(null)}
      />
    </div>
  );
}

export default ProjectsPage;
