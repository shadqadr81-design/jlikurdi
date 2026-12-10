import { useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, CheckCircle2, Clock, Facebook, Instagram, Loader2, Mail, MapPin, MessageCircle, Phone, Send, Youtube } from 'lucide-react';
import type { Settings } from '../lib/types';
import { useI18n } from '../lib/i18n';
import { api } from '../lib/api';
import SectionHeading from './SectionHeading';
import TiltCard from './TiltCard';

function TikTok({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48z" />
    </svg>
  );
}

type Errors = Partial<Record<'name' | 'email' | 'message', string>>;

export default function Contact({ settings }: { settings: Settings | null }) {
  const { t, pick } = useI18n();
  const [form, setForm] = useState({ name: '', email: '', phone: '', service: 'reklam', message: '' });
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');

  const s = settings || {};
  const wa = s.whatsapp ? `https://wa.me/${s.whatsapp.replace(/[^\d]/g, '')}` : null;

  const info = [
    s.phone && { icon: Phone, label: t('contact.phone'), value: s.phone, href: `tel:${s.phone.replace(/\s/g, '')}`, ltr: true },
    s.whatsapp && { icon: MessageCircle, label: t('contact.whatsapp'), value: s.whatsapp, href: wa, ltr: true },
    s.email && { icon: Mail, label: t('contact.email'), value: s.email, href: `mailto:${s.email}`, ltr: true },
    pick(s, 'address') && { icon: MapPin, label: t('contact.address'), value: pick(s, 'address'), href: s.map_url || null, ltr: false },
    pick(s, 'hours') && { icon: Clock, label: t('contact.hours'), value: pick(s, 'hours'), href: null, ltr: false },
  ].filter(Boolean) as { icon: typeof Phone; label: string; value: string; href: string | null; ltr: boolean }[];

  const socials = [
    s.instagram && { icon: Instagram, href: s.instagram, name: 'Instagram' },
    s.facebook && { icon: Facebook, href: s.facebook, name: 'Facebook' },
    s.tiktok && { icon: TikTok, href: s.tiktok, name: 'TikTok' },
    s.youtube && { icon: Youtube, href: s.youtube, name: 'YouTube' },
  ].filter(Boolean) as { icon: (p: { className?: string }) => React.ReactNode; href: string; name: string }[];

  const validate = () => {
    const e: Errors = {};
    if (!form.name.trim()) e.name = t('form.required');
    if (!form.email.trim()) e.email = t('form.required');
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) e.email = t('form.invalidEmail');
    if (!form.message.trim()) e.message = t('form.required');
    else if (form.message.trim().length < 5) e.message = t('form.tooShort');
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    setStatus('sending');
    try {
      await api('/api/messages', { method: 'POST', body: form });
      setStatus('done');
      setForm({ name: '', email: '', phone: '', service: 'reklam', message: '' });
    } catch {
      setStatus('error');
    }
  };

  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (errors[k as keyof Errors]) setErrors((er) => ({ ...er, [k]: undefined }));
  };

  return (
    <section id="contact" className="relative scroll-mt-16 overflow-hidden">
      <div className="absolute -bottom-40 -end-40 h-[600px] w-[600px] rounded-full bg-tiger/10 blur-[140px]" />
      <img
        src="/brand/tiger.png"
        alt=""
        aria-hidden
        className="pointer-events-none absolute -start-32 top-40 w-[520px] rotate-[-12deg] opacity-[0.04] grayscale"
      />
      <div className="relative mx-auto max-w-7xl px-5 py-24 md:px-8 md:py-36">
        <SectionHeading number="03" eyebrow={t('contact.eyebrow')} title={t('contact.title')} desc={t('contact.desc')} />

        <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12">
          <div className="space-y-3">
            {info.map((it, i) => {
              const Icon = it.icon;
              const inner = (
                <div className="group flex items-center gap-5 rounded-2xl border border-bone/10 bg-bone/[0.02] p-5 transition duration-300 hover:border-tiger/50 hover:bg-tiger/[0.06]">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-tiger to-ember text-ink shadow-[0_10px_30px_-10px_rgba(255,107,26,0.8)]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="label mb-1 text-mist">{it.label}</p>
                    <p className="truncate text-lg font-medium text-bone rtl:text-right" dir={it.ltr ? 'ltr' : undefined}>
                      {it.value}
                    </p>
                  </div>
                  {it.href && <ArrowUpRight className="h-5 w-5 text-bone/30 transition group-hover:text-tiger rtl:-scale-x-100" />}
                </div>
              );
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08, duration: 0.6 }}
                >
                  {it.href ? (
                    <a href={it.href} target={it.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">
                      {inner}
                    </a>
                  ) : (
                    inner
                  )}
                </motion.div>
              );
            })}

            {socials.length > 0 && (
              <div className="pt-6">
                <p className="label mb-4 text-mist">{t('contact.follow')}</p>
                <div className="flex gap-3">
                  {socials.map((so) => {
                    const Icon = so.icon;
                    return (
                      <a
                        key={so.name}
                        href={so.href}
                        target="_blank"
                        rel="noreferrer"
                        title={so.name}
                        className="grid h-12 w-12 place-items-center rounded-full border border-bone/15 text-bone transition duration-300 hover:-translate-y-1 hover:border-tiger hover:bg-tiger hover:text-ink"
                      >
                        <Icon className="h-5 w-5" />
                      </a>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <TiltCard max={4} className="rounded-[28px]">
            <div className="relative overflow-hidden rounded-[28px] border border-bone/10 bg-gradient-to-br from-ink-3 to-ink-2 p-6 md:p-10">
              <div className="absolute -end-20 -top-20 h-60 w-60 rounded-full bg-tiger/20 blur-3xl" />
              <AnimatePresence mode="wait">
                {status === 'done' ? (
                  <motion.div
                    key="done"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="relative flex min-h-[420px] flex-col items-center justify-center gap-5 text-center"
                  >
                    <motion.div initial={{ rotate: -90, scale: 0 }} animate={{ rotate: 0, scale: 1 }} transition={{ type: 'spring', delay: 0.1 }}>
                      <CheckCircle2 className="h-20 w-20 text-tiger" strokeWidth={1.4} />
                    </motion.div>
                    <p className="font-display text-2xl font-semibold">{t('form.success')}</p>
                    <button onClick={() => setStatus('idle')} className="rounded-full border border-bone/20 px-6 py-3 text-sm transition hover:border-tiger hover:text-tiger">
                      {t('form.another')}
                    </button>
                  </motion.div>
                ) : (
                  <motion.form key="form" onSubmit={submit} noValidate initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative space-y-5">
                    <h3 className="font-display text-3xl font-semibold">{t('form.title')}</h3>
                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <input className={`field ${errors.name ? 'invalid' : ''}`} placeholder={t('form.name')} value={form.name} onChange={set('name')} />
                        {errors.name && <p className="mt-1.5 text-xs text-red-400">{errors.name}</p>}
                      </div>
                      <div>
                        <input
                          type="email"
                          className={`field ${errors.email ? 'invalid' : ''}`}
                          placeholder={t('form.email')}
                          value={form.email}
                          onChange={set('email')}
                        />
                        {errors.email && <p className="mt-1.5 text-xs text-red-400">{errors.email}</p>}
                      </div>
                    </div>
                    <input type="tel" className="field" placeholder={t('form.phone')} value={form.phone} onChange={set('phone')} />
                    <div>
                      <p className="label mb-3 text-mist">{t('form.service')}</p>
                      <div className="grid grid-cols-3 gap-2">
                        {(['reklam', 'website', 'both'] as const).map((sv) => (
                          <button
                            type="button"
                            key={sv}
                            onClick={() => setForm((f) => ({ ...f, service: sv }))}
                            className={`rounded-xl border px-3 py-3 text-sm font-medium transition ${
                              form.service === sv ? 'border-tiger bg-tiger text-ink' : 'border-bone/10 text-bone/70 hover:border-bone/30'
                            }`}
                          >
                            {t(sv === 'reklam' ? 'form.svcReklam' : sv === 'website' ? 'form.svcWebsite' : 'form.svcBoth')}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <textarea
                        rows={5}
                        className={`field resize-none ${errors.message ? 'invalid' : ''}`}
                        placeholder={t('form.message')}
                        value={form.message}
                        onChange={set('message')}
                      />
                      {errors.message && <p className="mt-1.5 text-xs text-red-400">{errors.message}</p>}
                    </div>
                    {status === 'error' && <p className="rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-300">{t('form.error')}</p>}
                    <button
                      type="submit"
                      disabled={status === 'sending'}
                      className="group relative flex w-full items-center justify-center gap-3 overflow-hidden rounded-full bg-tiger py-4 font-semibold text-ink transition hover:shadow-[0_0_40px_-5px_rgba(255,107,26,0.8)] disabled:opacity-60"
                    >
                      <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/40 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                      {status === 'sending' ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5 rtl:-scale-x-100" />}
                      {status === 'sending' ? t('form.sending') : t('form.send')}
                    </button>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </TiltCard>
        </div>
      </div>
    </section>
  );
}
