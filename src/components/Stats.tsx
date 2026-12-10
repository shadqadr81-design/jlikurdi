import { useEffect, useRef, useState } from 'react';
import { animate, motion, useInView } from 'framer-motion';
import { useI18n } from '../lib/i18n';
import type { Project } from '../lib/types';

function Counter({ to }: { to: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const c = animate(0, to, { duration: 1.8, ease: [0.22, 1, 0.36, 1], onUpdate: (n) => setV(Math.round(n)) });
    return () => c.stop();
  }, [inView, to]);
  return <span ref={ref}>{v}</span>;
}

export default function Stats({ projects }: { projects: Project[] }) {
  const { t } = useI18n();
  const reklams = projects.filter((p) => p.type === 'reklam').length;
  const sites = projects.filter((p) => p.type === 'website').length;
  const clients = new Set(projects.map((p) => (p.client || '').trim().toLowerCase()).filter(Boolean)).size;
  const items = [
    { n: reklams, l: t('stats.reklams') },
    { n: sites, l: t('stats.websites') },
    { n: clients, l: t('stats.clients') },
    { n: 3, l: t('stats.languages') },
  ];
  return (
    <section id="stats" className="relative mx-auto max-w-7xl px-5 py-20 md:px-8">
      <div className="grid grid-cols-2 overflow-hidden rounded-3xl border border-bone/10 bg-bone/[0.02] md:grid-cols-4">
        {items.map((it, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1, duration: 0.7 }}
            className={`group relative p-6 md:p-10 ${i % 2 === 0 ? 'border-e border-bone/10' : ''} ${i < 2 ? 'border-b border-bone/10 md:border-b-0' : ''} ${
              i === 1 ? 'md:border-e' : ''
            }`}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-tiger/10 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
            <div className="relative font-display text-5xl font-semibold text-bone md:text-7xl" dir="ltr" style={{ fontFamily: '"Bodoni Moda", serif' }}>
              <Counter to={it.n} />
              <span className="text-tiger">+</span>
            </div>
            <p className="relative mt-3 text-sm text-mist">{it.l}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
