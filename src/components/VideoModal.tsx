import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import type { Project } from '../lib/types';
import { embedUrl, parseVideo } from '../lib/media';
import { useI18n } from '../lib/i18n';

export default function VideoModal({ project, onClose }: { project: Project | null; onClose: () => void }) {
  const { t, pick } = useI18n();

  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [project, onClose]);

  const src = project?.video_url ? parseVideo(project.video_url) : null;

  return (
    <AnimatePresence>
      {project && src && (
        <motion.div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/90 p-4 backdrop-blur-xl md:p-10"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.85, rotateX: 25, y: 60, opacity: 0 }}
            animate={{ scale: 1, rotateX: 0, y: 0, opacity: 1 }}
            exit={{ scale: 0.9, y: 40, opacity: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformPerspective: 1200 }}
            className="w-full max-w-6xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <p className="label mb-2 text-tiger">
                  {[project.client, project.category, project.year].filter(Boolean).join(' · ')}
                </p>
                <h3 className="font-display text-2xl font-semibold md:text-4xl">{pick(project, 'title')}</h3>
              </div>
              <button
                onClick={onClose}
                className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-bone/20 text-bone transition hover:rotate-90 hover:border-tiger hover:text-tiger"
                aria-label={t('close')}
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="relative aspect-video overflow-hidden rounded-2xl border border-bone/10 bg-black shadow-[0_40px_120px_-20px_rgba(255,107,26,0.35)]">
              {src.kind === 'file' ? (
                <video src={src.url} className="h-full w-full" controls autoPlay playsInline />
              ) : (
                <iframe
                  src={embedUrl(src)}
                  title={project.title_en}
                  className="h-full w-full"
                  allow="autoplay; fullscreen; picture-in-picture"
                  allowFullScreen
                />
              )}
            </div>
            {pick(project, 'description') && (
              <p className="mt-5 max-w-3xl leading-relaxed text-bone/70">{pick(project, 'description')}</p>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
