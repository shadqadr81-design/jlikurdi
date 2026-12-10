import { motion } from 'framer-motion';
import { LANGS, useI18n } from '../lib/i18n';

export default function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { lang, setLang } = useI18n();
  return (
    <div className="relative flex items-center rounded-full border border-bone/10 bg-ink-2/70 p-1 backdrop-blur" dir="ltr">
      {LANGS.map((l) => (
        <button
          key={l.code}
          onClick={() => setLang(l.code)}
          className={`relative rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
            compact ? 'px-2.5' : ''
          } ${lang === l.code ? 'text-ink' : 'text-bone/70 hover:text-bone'}`}
          style={{ fontFamily: l.code === 'en' ? 'Manrope, sans-serif' : 'Vazirmatn, sans-serif' }}
          aria-pressed={lang === l.code}
          title={l.label}
        >
          {lang === l.code && (
            <motion.span
              layoutId={compact ? 'lang-pill-m' : 'lang-pill'}
              className="absolute inset-0 rounded-full bg-tiger"
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            />
          )}
          <span className="relative">{l.short}</span>
        </button>
      ))}
    </div>
  );
}
