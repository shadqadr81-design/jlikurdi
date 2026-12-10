import { motion } from 'framer-motion';
import { ArrowDown, Play, MonitorSmartphone } from 'lucide-react';
import { useI18n } from '../lib/i18n';
import { lazy, Suspense } from 'react';
const HeroScene = lazy(() => import('./HeroScene'));
import Tiger3D from './Tiger3D';

export default function Hero() {
  const { t, lang } = useI18n();
  const words = t('hero.title').split(' ');

  return (
    <section id="top" className="relative flex min-h-[100svh] items-center overflow-hidden pb-20 pt-28">
      <div className="grid-lines absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_75%)]" />
      <div className="absolute -top-40 start-1/3 h-[600px] w-[600px] rounded-full bg-tiger/15 blur-[140px]" />
      <Suspense fallback={null}>
        <HeroScene />
      </Suspense>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ink to-transparent" />

      <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-6 px-5 md:px-8 lg:grid-cols-[1.15fr_1fr]">
        <div className="order-2 lg:order-1">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="mb-6 flex items-center gap-4"
          >
            <img src="/brand/wordmark-light.png" alt="SHAD — Web Design & Reklam" className="h-10 w-auto opacity-90 md:h-12" />
            <span className="h-10 w-px bg-bone/15" />
            <span className="label text-tiger">{t('hero.eyebrow')}</span>
          </motion.div>

          <h1
            key={lang}
            className={`font-display font-semibold leading-[0.95] tracking-tight ${
              lang === 'en' ? 'text-[3.6rem] sm:text-[5.5rem] xl:text-[8rem]' : 'text-[3.2rem] leading-[1.25] sm:text-[5rem] xl:text-[6.8rem]'
            }`}
          >
            {words.map((w, i) => (
              <span key={i} className="inline-block overflow-hidden pb-2 align-bottom" style={{ perspective: 600 }}>
                <motion.span
                  initial={{ y: '110%', rotateX: -70, opacity: 0 }}
                  animate={{ y: 0, rotateX: 0, opacity: 1 }}
                  transition={{ duration: 1.1, delay: 0.55 + i * 0.14, ease: [0.22, 1, 0.36, 1] }}
                  className={`inline-block ${i === words.length - 1 ? 'text-tiger-gradient italic' : 'text-bone-sheen'}`}
                  style={{ transformOrigin: 'bottom' }}
                >
                  {w}
                </motion.span>
                {i < words.length - 1 && <span>&nbsp;</span>}
              </span>
            ))}
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 1.2, type: 'spring' }}
              className="ms-1 inline-block h-3 w-3 rounded-full bg-tiger align-baseline md:h-5 md:w-5"
            />
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1 }}
            className="mt-8 max-w-xl text-lg leading-relaxed text-bone/65 md:text-xl"
          >
            {t('hero.sub')}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.2 }}
            className="mt-10 flex flex-wrap gap-3"
          >
            <a
              href="#reklams"
              className="group relative flex items-center gap-3 overflow-hidden rounded-full bg-tiger px-7 py-4 font-semibold text-ink transition hover:shadow-[0_0_40px_-5px_rgba(255,107,26,0.8)]"
            >
              <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/40 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
              <Play className="h-4 w-4 fill-ink" />
              {t('hero.ctaReklams')}
            </a>
            <a
              href="#websites"
              className="flex items-center gap-3 rounded-full border border-bone/20 px-7 py-4 font-semibold text-bone backdrop-blur transition hover:border-bone hover:bg-bone hover:text-ink"
            >
              <MonitorSmartphone className="h-4 w-4" />
              {t('hero.ctaWebsites')}
            </a>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.7, rotateY: -40 }}
          animate={{ opacity: 1, scale: 1, rotateY: 0 }}
          transition={{ duration: 1.6, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="order-1 mx-auto w-[min(78vw,340px)] sm:w-[400px] lg:order-2 lg:w-full lg:max-w-[540px]"
        >
          <Tiger3D />
        </motion.div>
      </div>

      <motion.a
        href="#stats"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.8 }}
        className="absolute bottom-8 start-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-3 text-bone/50 md:flex rtl:translate-x-1/2"
      >
        <span className="label">{t('hero.scroll')}</span>
        <span className="relative h-12 w-7 rounded-full border border-bone/25">
          <motion.span
            animate={{ y: [6, 22, 6] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="absolute start-1/2 top-0 h-2 w-1 -translate-x-1/2 rounded-full bg-tiger rtl:translate-x-1/2"
          />
        </span>
        <ArrowDown className="h-3 w-3" />
      </motion.a>
    </section>
  );
}
