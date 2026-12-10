import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, Loader2 } from 'lucide-react';
import type { Settings } from '../../lib/types';
import { api } from '../../lib/api';
import Loader from '../Loader';

const groups: { title: string; fields: { k: keyof Settings; label: string; ph: string; rtl?: boolean; area?: boolean }[] }[] = [
  {
    title: 'Direct contact',
    fields: [
      { k: 'phone', label: 'Phone', ph: '+964 750 000 0000' },
      { k: 'whatsapp', label: 'WhatsApp number', ph: '+964 750 000 0000' },
      { k: 'email', label: 'Email', ph: 'hello@shad.studio' },
    ],
  },
  {
    title: 'Social links',
    fields: [
      { k: 'instagram', label: 'Instagram URL', ph: 'https://instagram.com/…' },
      { k: 'facebook', label: 'Facebook URL', ph: 'https://facebook.com/…' },
      { k: 'tiktok', label: 'TikTok URL', ph: 'https://tiktok.com/@…' },
      { k: 'youtube', label: 'YouTube URL', ph: 'https://youtube.com/@…' },
    ],
  },
  {
    title: 'Studio address',
    fields: [
      { k: 'address_en', label: 'Address — English', ph: 'Erbil, Kurdistan Region, Iraq' },
      { k: 'address_ku', label: 'Address — کوردی', ph: 'هەولێر، هەرێمی کوردستان', rtl: true },
      { k: 'address_ar', label: 'Address — العربية', ph: 'أربيل، إقليم كوردستان', rtl: true },
      { k: 'map_url', label: 'Google Maps link', ph: 'https://maps.google.com/…' },
    ],
  },
  {
    title: 'Working hours',
    fields: [
      { k: 'hours_en', label: 'Hours — English', ph: 'Sat – Thu · 10:00 – 19:00' },
      { k: 'hours_ku', label: 'Hours — کوردی', ph: 'شەممە – پێنجشەممە', rtl: true },
      { k: 'hours_ar', label: 'Hours — العربية', ph: 'السبت – الخميس', rtl: true },
    ],
  },
];

export default function SettingsEditor() {
  const [s, setS] = useState<Settings>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const fetchSettings = async () => {
    try {
      setS(await api<Settings>('/api/settings'));
    } catch (e) {
      setMsg({ ok: false, text: e instanceof Error ? e.message : 'Failed to load' });
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchSettings();
  }, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setMsg(null);
    if (s.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.email)) return setMsg({ ok: false, text: 'Please enter a valid email.' });
    for (const k of ['instagram', 'facebook', 'tiktok', 'youtube', 'map_url'] as const) {
      const v = s[k];
      if (v && !/^https?:\/\//i.test(v)) return setMsg({ ok: false, text: `${k} must start with https://` });
    }
    setSaving(true);
    try {
      await api('/api/settings', { method: 'PUT', body: s });
      await fetchSettings();
      setMsg({ ok: true, text: 'Contact info updated — live on the site now.' });
    } catch (err) {
      setMsg({ ok: false, text: err instanceof Error ? err.message : 'Save failed' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader />;

  return (
    <form onSubmit={submit} className="space-y-6" noValidate>
      {groups.map((g) => (
        <div key={g.title} className="rounded-3xl border border-bone/10 bg-ink-2 p-6">
          <h3 className="mb-5 text-lg font-semibold">{g.title}</h3>
          <div className="grid gap-4 md:grid-cols-2">
            {g.fields.map((f) => (
              <div key={f.k}>
                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-mist">{f.label}</label>
                <input
                  dir={f.rtl ? 'rtl' : 'ltr'}
                  className="field"
                  placeholder={f.ph}
                  value={(s[f.k] as string) || ''}
                  onChange={(e) => setS((x) => ({ ...x, [f.k]: e.target.value }))}
                  style={f.rtl ? { fontFamily: 'Vazirmatn, sans-serif' } : undefined}
                />
              </div>
            ))}
          </div>
        </div>
      ))}
      <div className="sticky bottom-4 flex flex-wrap items-center justify-end gap-4 rounded-full border border-bone/10 bg-ink/90 p-2 ps-6 backdrop-blur">
        {msg && (
          <p className={`flex items-center gap-2 text-sm ${msg.ok ? 'text-emerald-400' : 'text-red-400'}`}>
            {msg.ok && <CheckCircle2 className="h-4 w-4" />} {msg.text}
          </p>
        )}
        <button type="submit" disabled={saving} className="flex items-center gap-2 rounded-full bg-tiger px-7 py-3 text-sm font-semibold text-ink hover:bg-amber disabled:opacity-60">
          {saving && <Loader2 className="h-4 w-4 animate-spin" />} Save contact info
        </button>
      </div>
    </form>
  );
}
