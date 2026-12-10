import { Link } from 'react-router-dom';
import { ArrowUp, Lock } from 'lucide-react';
import { useI18n } from '../lib/i18n';

export default function Footer() {
  const { t } = useI18n();
  return (
    <footer className="relative overflow-hidden border-t border-bone/10">
      <div className="mx-auto max-w-7xl px-5 pt-20 md:px-8">
        <div className="flex flex-col justify-between gap-10 md:flex-row md:items-end">
          <div>
            <img src="/brand/wordmark-light.png" alt="SHAD — Web Design & Reklam" className="h-16 w-auto" />
            <p className="mt-6 max-w-sm text-mist">{t('footer.line')}</p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-sm text-bone/70">
            <a href="#reklams" className="hover:text-tiger">{t('nav.reklams')}</a>
            <a href="#websites" className="hover:text-tiger">{t('nav.websites')}</a>
            <a href="#contact" className="hover:text-tiger">{t('nav.contact')}</a>
            <Link to="/admin/login" className="flex items-center gap-1.5 hover:text-tiger">
              <Lock className="h-3.5 w-3.5" /> {t('nav.admin')}
            </Link>
            <a href="#top" className="grid h-11 w-11 place-items-center rounded-full bg-tiger text-ink transition hover:-translate-y-1" aria-label="Back to top">
              <ArrowUp className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>
      <div
        aria-hidden
        dir="ltr"
        className="pointer-events-none mt-10 select-none text-center font-black leading-[0.8] tracking-tighter text-transparent [-webkit-text-stroke:1px_rgba(255,107,26,0.25)]"
        style={{ fontFamily: '"Bodoni Moda", serif', fontSize: 'clamp(6rem, 26vw, 24rem)' }}
      >
        SHAD
      </div>
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-2 border-t border-bone/10 px-5 py-6 text-xs text-mist md:flex-row md:px-8">
        <span dir="ltr">© {new Date().getFullYear()} Shad — {t('footer.tagline')}</span>
        <span>{t('footer.rights')}</span>
      </div>
    </footer>
  );
}
