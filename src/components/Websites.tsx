import { motion } from 'framer-motion';
import { ArrowUpRight, EyeOff, Globe, Lock } from 'lucide-react';
import type { Project } from '../lib/types';
import { prettyUrl, siteThumb } from '../lib/media';
import { useI18n } from '../lib/i18n';
import SectionHeading from './SectionHeading';
import TiltCard from './TiltCard';
import TigerStripes from './TigerStripes';

function SiteCard({ p, i }: { p: Project; i: number }) {
  const { t, pick } = useI18n();
  const img = siteThumb(p.website_url, p.thumbnail_url);
  const Wrapper = p.website_url ? 'a' : 'div';
  return (
    <motion.div
      initial={{ opacity: 0, y: 80, rotateY: i % 2 ? -14 : 14 }}
      whileInView={{ opacity: 1, y: 0, rotateY: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
      style={{ transformPerspective: 1400 }}
      className={i % 2 === 1 ? 'md:mt-24' : ''}
    >
      <TiltCard className="rounded-[28px]" max={7}>
        <Wrapper
          {...(p.website_url ? { href: p.website_url, target: '_blank', rel: 'noreferrer' } : {})}
          className="group block rounded-[28px] bg-ink p-2.5 shadow-[0_50px_100px_-30px_rgba(9,9,11,0.55)] transition-shadow duration-500 hover:shadow-[0_60px_120px_-30px_rgba(255,107,26,0.45)]"
        >
          {/* browser chrome */}
          <div className="flex items-center gap-3 px-3 py-2.5" dir="ltr">
            <div className="flex gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-tiger" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber" />
              <span className="h-2.5 w-2.5 rounded-full bg-bone/30" />
            </div>
            <div className="flex flex-1 items-center gap-2 truncate rounded-full bg-bone/5 px-3 py-1 font-mono text-[11px] text-bone/50">
              <Lock className="h-3 w-3 shrink-0" />
              <span className="truncate">{prettyUrl(p.website_url) || 'shad.studio/preview'}</span>
            </div>
          </div>
          <div className="relative aspect-[16/10] overflow-hidden rounded-[20px] bg-ink-3">
            {img ? (
              <img
                src={img}
                alt={p.title_en}
                loading="lazy"
                className="h-full w-full object-cover object-top transition-all duration-[2500ms] ease-out group-hover:scale-105 group-hover:object-bottom"
              />
            ) : (
              <div className="grid h-full place-items-center text-bone/30">
                <Globe className="h-12 w-12" />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-transparent opacity-70 transition group-hover:opacity-100" />
            {p.is_private && (
              <span className="absolute start-4 top-4 flex items-center gap-1 rounded-full bg-bone px-3 py-1 text-xs font-semibold text-ink">
                <EyeOff className="h-3 w-3" /> {t('private')}
              </span>
            )}
            {p.website_url && (
              <span
                className="absolute bottom-4 end-4 flex translate-y-4 items-center gap-2 rounded-full bg-tiger px-4 py-2 text-sm font-semibold text-ink opacity-0 transition duration-500 group-hover:translate-y-0 group-hover:opacity-100"
                style={{ transform: 'translateZ(50px)' }}
              >
                {t('visit')} <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" />
              </span>
            )}
          </div>
          <div className="flex items-end justify-between gap-4 px-3 pb-3 pt-5">
            <div>
              <p className="label mb-2 text-tiger">{[p.category, p.year].filter(Boolean).join(' · ')}</p>
              <h3 className="font-display text-2xl font-semibold text-bone md:text-3xl">{pick(p, 'title')}</h3>
              {pick(p, 'description') && <p className="mt-2 max-w-md text-sm leading-relaxed text-bone/55">{pick(p, 'description')}</p>}
            </div>
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-bone/15 text-bone transition duration-500 group-hover:rotate-45 group-hover:border-tiger group-hover:bg-tiger group-hover:text-ink">
              <ArrowUpRight className="h-5 w-5 rtl:-scale-x-100" />
            </span>
          </div>
        </Wrapper>
      </TiltCard>
    </motion.div>
  );
}

export default function Websites({ projects }: { projects: Project[] }) {
  const { t } = useI18n();
  return (
    <section id="websites" className="relative scroll-mt-16 bg-paper text-ink">
      <TigerStripes className="absolute inset-x-0 top-0 h-16 w-full md:h-24" />
      <div className="absolute inset-0 opacity-60 [background-image:radial-gradient(rgba(9,9,11,0.08)_1px,transparent_1px)] [background-size:22px_22px]" />
      <div className="relative mx-auto max-w-7xl px-5 pb-32 pt-36 md:px-8 md:pb-44 md:pt-48">
        <SectionHeading light number="02" eyebrow={t('websites.eyebrow')} title={t('websites.title')} desc={t('websites.desc')} />
        {projects.length === 0 ? (
          <div className="flex flex-col items-center gap-4 rounded-3xl border border-dashed border-ink/15 py-24 text-ink/50">
            <Globe className="h-10 w-10 text-tiger" />
            {t('empty.websites')}
          </div>
        ) : (
          <div className="grid gap-10 md:grid-cols-2 md:gap-12">
            {projects.map((p, i) => (
              <SiteCard key={p.id} p={p} i={i} />
            ))}
          </div>
        )}
      </div>
      <TigerStripes className="absolute inset-x-0 bottom-0 h-16 w-full md:h-24" flip />
    </section>
  );
}
