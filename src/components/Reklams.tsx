import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { Project } from '../lib/types';
import { useI18n } from '../lib/i18n';
import SectionHeading from './SectionHeading';
import ReklamCard from './ReklamCard';
import VideoModal from './VideoModal';
import { Film } from 'lucide-react';

export default function Reklams({ projects }: { projects: Project[] }) {
  const { t } = useI18n();
  const [cat, setCat] = useState<string>('__all');
  const [open, setOpen] = useState<Project | null>(null);

  const cats = useMemo(() => Array.from(new Set(projects.map((p) => p.category).filter(Boolean) as string[])), [projects]);
  const list = useMemo(() => {
    const f = cat === '__all' ? projects : projects.filter((p) => p.category === cat);
    return [...f].sort((a, b) => Number(b.featured) - Number(a.featured));
  }, [projects, cat]);

  return (
    <section id="reklams" className="relative mx-auto max-w-7xl scroll-mt-24 px-5 py-24 md:px-8 md:py-36">
      <SectionHeading number="01" eyebrow={t('reklams.eyebrow')} title={t('reklams.title')} desc={t('reklams.desc')} />

      {cats.length > 1 && (
        <div className="scrollbar-none -mx-5 mb-10 flex gap-2 overflow-x-auto px-5 md:mx-0 md:px-0">
          {['__all', ...cats].map((c) => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={`relative shrink-0 rounded-full border px-5 py-2.5 text-sm font-medium transition ${
                cat === c ? 'border-tiger text-ink' : 'border-bone/15 text-bone/70 hover:border-bone/40 hover:text-bone'
              }`}
            >
              {cat === c && <motion.span layoutId="reklam-cat" className="absolute inset-0 rounded-full bg-tiger" />}
              <span className="relative">{c === '__all' ? t('all') : c}</span>
            </button>
          ))}
        </div>
      )}

      {list.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-3xl border border-dashed border-bone/15 py-24 text-mist">
          <Film className="h-10 w-10 text-tiger" />
          {t('empty.reklams')}
        </div>
      ) : (
        <motion.div layout className="grid auto-rows-auto gap-5 md:grid-cols-3 md:gap-6">
          <AnimatePresence mode="popLayout">
            {list.map((p, i) => {
              const hasBig = list.length > 2;
              const rest = hasBig ? list.length - 3 : 0;
              const rem = rest % 3;
              const last = i === list.length - 1;
              let span: 'big' | 'wide3' | 'wide2' | 'normal' = 'normal';
              if (hasBig && i === 0) span = 'big';
              else if (hasBig && i >= 3 && rem === 1 && last) span = 'wide3';
              else if (hasBig && i >= 3 && rem === 2 && i === list.length - 2) span = 'wide2';
              else if (!hasBig && list.length === 1) span = 'wide3';
              return <ReklamCard key={p.id} p={p} index={i} span={span} onOpen={() => setOpen(p)} />;
            })}
          </AnimatePresence>
        </motion.div>
      )}

      <VideoModal project={open} onClose={() => setOpen(null)} />
    </section>
  );
}
