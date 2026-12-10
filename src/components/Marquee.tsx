import { Asterisk } from 'lucide-react';
import { useI18n } from '../lib/i18n';

export default function Marquee() {
  const { t } = useI18n();
  const items = [t('marquee.1'), t('marquee.2'), t('marquee.3'), t('marquee.4'), t('marquee.5'), t('marquee.6')];
  const row = [...items, ...items];
  return (
    <div className="relative z-10 overflow-hidden py-10" dir="ltr">
    <div className="relative -rotate-2 scale-105 border-y border-ink/20 bg-tiger py-5 text-ink shadow-[0_20px_60px_-20px_rgba(255,107,26,0.6)]" dir="ltr">
      <div className="flex w-max animate-marquee">
        {[0, 1].map((k) => (
          <div key={k} className="flex shrink-0 items-center">
            {row.map((it, i) => (
              <span key={i} className="flex items-center gap-8 px-8 font-display text-2xl font-bold italic md:text-4xl">
                {it}
                <Asterisk className="h-6 w-6 shrink-0" strokeWidth={3} />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
    </div>
  );
}
