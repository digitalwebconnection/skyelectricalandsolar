import { useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Star, MapPin } from "lucide-react";
import type { ProjectItem } from "../data/projectsData";

interface ReviewModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export function ReviewModal({ project, onClose }: ReviewModalProps) {
  useEffect(() => {
    if (!project) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && project.review && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          role="dialog"
          aria-modal="true"
          aria-label={`Customer review for ${project.title}`}
          className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.2 }}
            className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 relative space-y-4"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close review modal"
              className="absolute top-3 right-3 min-w-11 min-h-11 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-3.5 pr-6">
              {project.review.customerPhoto ? (
                <img
                  src={project.review.customerPhoto}
                  alt={project.review.customerName}
                  className="w-12 h-12 rounded-full object-cover border border-orange-200 shrink-0"
                />
              ) : (
                <div className="w-12 h-12 rounded-full bg-orange-100 text-orange-700 font-bold flex items-center justify-center shrink-0">
                  {project.review.customerName.slice(0, 2).toUpperCase()}
                </div>
              )}
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {project.review.customerName}
                </h3>
                <div className="flex items-center gap-1 text-xs text-slate-500">
                  <MapPin className="h-3 w-3 text-orange-500" />
                  <span>{project.location}</span>
                </div>
              </div>
            </div>

            <div
              className="flex items-center gap-1"
              aria-label={`${project.review.rating} out of 5 stars`}
            >
              {Array.from({ length: 5 }).map((_, idx) => (
                <Star
                  key={idx}
                  className={`h-4 w-4 ${
                    idx < project.review!.rating
                      ? "text-amber-400 fill-amber-400"
                      : "text-slate-200"
                  }`}
                />
              ))}
              {project.review.date && (
                <span className="text-xs text-slate-400 ml-2">{project.review.date}</span>
              )}
            </div>

            <p className="text-sm text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-100">
              &ldquo;{project.review.reviewText}&rdquo;
            </p>

            <div className="text-xs text-slate-500 font-medium">
              Project: <span className="text-slate-800 font-semibold">{project.title}</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default ReviewModal;
