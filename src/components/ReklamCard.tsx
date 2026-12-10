import { useRef } from 'react';
import { motion } from 'framer-motion';
import { EyeOff, Play, Star } from 'lucide-react';
import type { Project } from '../lib/types';
import { parseVideo, videoThumb } from '../lib/media';
import { useI18n } from '../lib/i18n';
import TiltCard from './TiltCard';

export default function ReklamCard({
  p,
  span,
  index,
  onOpen,
}: {
  p: Project;
  span: 'big' | 'wide3' | 'wide2' | 'normal';
  index: number;
  onOpen: () => void;
}) {
  const big = span === 'big';
  const wide = span === 'wide3' || span === 'wide2';
  const { t, pick } = useI18n();
  const vref = useRef<HTMLVideoElement>(null);
  const src = p.video_url ? parseVideo(p.video_url) : null;
  const thumb = videoThumb(p.video_url, p.thumbnail_url);
  const isFile = src?.kind === 'file';

  return (
    <motion.div
      initial={{ opacity: 0, y: 60, rotateX: 18 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.9, delay: (index % 3) * 0.1, ease: [0.22, 1, 0.36, 1] }}
      style={{ transformPerspective: 1200 }}
      className={big ? 'md:col-span-2 md:row-span-2' : span === 'wide3' ? 'md:col-span-3' : span === 'wide2' ? 'md:col-span-2' : ''}
    >
      <TiltCard className="h-full rounded-3xl" max={big ? 5 : 8}>
        <button
          onClick={onOpen}
          onMouseEnter={() => vref.current?.play().catch(() => {})}
          onMouseLeave={() => {
            if (vref.current) {
              vref.current.pause();
            }
          }}
          className="group relative block h-full w-full overflow-hidden rounded-3xl border border-bone/10 bg-ink-2 text-start"
        >
          <div className={`relative w-full overflow-hidden ${big ? 'aspect-video md:aspect-auto md:h-full md:min-h-[520px]' : wide ? `aspect-video md:aspect-auto md:h-full ${span === 'wide3' ? 'md:min-h-[380px]' : ''}` : 'aspect-video'}`}>
            {thumb ? (
              <img src={thumb} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-1000 group-hover:scale-110" />
            ) : null}
            {isFile && (
              <video
                ref={vref}
                src={`${(src as { url: string }).url}#t=0.5`}
                muted
                loop
                playsInline
                preload="metadata"
                className={`absolute inset-0 h-full w-full object-cover transition duration-1000 group-hover:scale-105 ${
                  thumb ? 'opacity-0 group-hover:opacity-100' : ''
                }`}
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-transparent" />
            <div className="absolute inset-0 bg-tiger/0 mix-blend-color transition duration-700 group-hover:bg-tiger/0" />

            <div className="absolute start-4 top-4 flex gap-2">
              {p.category && (
                <span className="rounded-full border border-bone/15 bg-ink/60 px-3 py-1 text-xs text-bone/80 backdrop-blur">{p.category}</span>
              )}
              {p.featured && (
                <span className="flex items-center gap-1 rounded-full bg-tiger px-3 py-1 text-xs font-semibold text-ink">
                  <Star className="h-3 w-3 fill-ink" /> {t('featured')}
                </span>
              )}
              {p.is_private && (
                <span className="flex items-center gap-1 rounded-full bg-bone px-3 py-1 text-xs font-semibold text-ink">
                  <EyeOff className="h-3 w-3" /> {t('private')}
                </span>
              )}
            </div>

            <div className="absolute inset-0 grid place-items-center" style={{ transform: 'translateZ(40px)' }}>
              <span className="relative grid h-16 w-16 place-items-center rounded-full bg-bone/10 backdrop-blur-md transition duration-500 group-hover:scale-110 group-hover:bg-tiger md:h-20 md:w-20">
                <span className="absolute inset-0 animate-ping rounded-full border border-tiger/50 opacity-0 group-hover:opacity-100" />
                <Play className="ms-1 h-6 w-6 fill-bone text-bone transition group-hover:fill-ink group-hover:text-ink" />
              </span>
            </div>

            <div className="absolute inset-x-0 bottom-0 p-5 md:p-7">
              <p className="label mb-2 text-tiger">
                {[p.client, p.year].filter(Boolean).join(' — ')}
              </p>
              <h3 className={`font-display font-semibold leading-tight text-bone ${big ? 'text-3xl md:text-5xl' : wide ? 'text-2xl md:text-4xl' : 'text-2xl'}`}>
                {pick(p, 'title')}
              </h3>
              {big && pick(p, 'description') && (
                <p className="mt-3 hidden max-w-lg text-sm leading-relaxed text-bone/65 md:block">{pick(p, 'description')}</p>
              )}
            </div>
          </div>
        </button>
      </TiltCard>
    </motion.div>
  );
}
