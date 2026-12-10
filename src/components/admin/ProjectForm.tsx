import { useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Film, Globe, Loader2, Star, X } from 'lucide-react';
import type { Project, ProjectType } from '../../lib/types';
import { api } from '../../lib/api';
import FileField from './FileField';

type Draft = Omit<Project, 'id' | 'created_at' | 'year' | 'sort_order'> & { id?: number; year: string; sort_order: string };

const empty = (type: ProjectType): Draft => ({
  type,
  title_en: '',
  title_ku: '',
  title_ar: '',
  description_en: '',
  description_ku: '',
  description_ar: '',
  client: '',
  category: '',
  year: String(new Date().getFullYear()),
  video_url: '',
  thumbnail_url: '',
  website_url: '',
  is_private: false,
  featured: false,
  sort_order: '0',
});

export default function ProjectForm({
  initial,
  defaultType,
  onClose,
  onSaved,
}: {
  initial: Project | null;
  defaultType: ProjectType;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [d, setD] = useState<Draft>(() =>
    initial
      ? {
          ...initial,
          title_ku: initial.title_ku || '',
          title_ar: initial.title_ar || '',
          description_en: initial.description_en || '',
          description_ku: initial.description_ku || '',
          description_ar: initial.description_ar || '',
          client: initial.client || '',
          category: initial.category || '',
          video_url: initial.video_url || '',
          thumbnail_url: initial.thumbnail_url || '',
          website_url: initial.website_url || '',
          year: initial.year ? String(initial.year) : '',
          sort_order: String(initial.sort_order ?? 0),
        }
      : empty(defaultType)
  );
  const [tab, setTab] = useState<'en' | 'ku' | 'ar'>('en');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [apiError, setApiError] = useState('');

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => {
    setD((x) => ({ ...x, [k]: v }));
    setErrors((e) => ({ ...e, [k as string]: '' }));
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!d.title_en?.trim()) e.title_en = 'English title is required';
    if (d.type === 'reklam' && !d.video_url?.trim()) e.video_url = 'Add a video link or upload a file';
    if (d.type === 'website') {
      if (!d.website_url?.trim() && !d.thumbnail_url?.trim()) e.website_url = 'Add the website URL (or at least a screenshot)';
      else if (d.website_url && !/^https?:\/\//i.test(d.website_url.trim())) e.website_url = 'URL must start with http:// or https://';
    }
    if (d.year && !/^\d{4}$/.test(d.year)) e.year = 'Use a 4-digit year';
    setErrors(e);
    if (e.title_en) setTab('en');
    return Object.keys(e).length === 0;
  };

  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    setSaving(true);
    setApiError('');
    try {
      await api('/api/projects', { method: initial ? 'PUT' : 'POST', body: { ...d, id: initial?.id } });
      onSaved();
    } catch (e) {
      setApiError(e instanceof Error ? e.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const langField = (field: 'title' | 'description') => `${field}_${tab}` as keyof Draft;
  const rtl = tab !== 'en';

  return (
    <motion.div
      className="fixed inset-0 z-[90] flex items-start justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur md:p-10"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.form
        onSubmit={submit}
        noValidate
        initial={{ y: 40, opacity: 0, scale: 0.97 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 20, opacity: 0 }}
        className="w-full max-w-3xl rounded-3xl border border-bone/10 bg-ink-2 p-6 md:p-8"
      >
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-semibold" style={{ fontFamily: '"Bodoni Moda", serif' }}>
            {initial ? 'Edit project' : 'New project'}
          </h2>
          <button type="button" onClick={onClose} className="grid h-10 w-10 place-items-center rounded-full border border-bone/15 hover:border-tiger hover:text-tiger">
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* type */}
        <div className="mb-6 grid grid-cols-2 gap-2">
          {(
            [
              ['reklam', 'Reklam (video)', Film],
              ['website', 'Website', Globe],
            ] as const
          ).map(([v, l, Icon]) => (
            <button
              type="button"
              key={v}
              onClick={() => set('type', v)}
              className={`flex items-center justify-center gap-2 rounded-2xl border py-3 text-sm font-semibold transition ${
                d.type === v ? 'border-tiger bg-tiger text-ink' : 'border-bone/10 text-bone/70 hover:border-bone/30'
              }`}
            >
              <Icon className="h-4 w-4" /> {l}
            </button>
          ))}
        </div>

        {/* language tabs */}
        <div className="mb-3 flex gap-1 rounded-full border border-bone/10 p-1 text-sm">
          {(
            [
              ['en', 'English *'],
              ['ku', 'کوردی'],
              ['ar', 'العربية'],
            ] as const
          ).map(([c, l]) => (
            <button
              type="button"
              key={c}
              onClick={() => setTab(c)}
              className={`flex-1 rounded-full py-2 transition ${tab === c ? 'bg-bone text-ink' : 'text-bone/60 hover:text-bone'}`}
            >
              {l}
            </button>
          ))}
        </div>
        <div className="mb-6 space-y-3 rounded-2xl border border-bone/5 bg-bone/[0.02] p-4">
          <div>
            <input
              dir={rtl ? 'rtl' : 'ltr'}
              className={`field ${errors.title_en && tab === 'en' ? 'invalid' : ''}`}
              placeholder={`Title (${tab.toUpperCase()})`}
              value={(d[langField('title')] as string) || ''}
              onChange={(e) => set(langField('title'), e.target.value as never)}
              style={rtl ? { fontFamily: 'Vazirmatn, sans-serif' } : undefined}
            />
            {errors.title_en && tab === 'en' && <p className="mt-1.5 text-xs text-red-400">{errors.title_en}</p>}
          </div>
          <textarea
            dir={rtl ? 'rtl' : 'ltr'}
            rows={3}
            className="field resize-none"
            placeholder={`Short description (${tab.toUpperCase()})`}
            value={(d[langField('description')] as string) || ''}
            onChange={(e) => set(langField('description'), e.target.value as never)}
            style={rtl ? { fontFamily: 'Vazirmatn, sans-serif' } : undefined}
          />
          {tab !== 'en' && <p className="text-xs text-mist">Leave empty to fall back to English.</p>}
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-mist">Client</label>
            <input className="field" placeholder="e.g. Zagros Grill" value={d.client || ''} onChange={(e) => set('client', e.target.value)} />
          </div>
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-mist">Category</label>
            <input className="field" placeholder={d.type === 'reklam' ? 'e.g. Food & Drink' : 'e.g. E-commerce'} value={d.category || ''} onChange={(e) => set('category', e.target.value)} />
          </div>
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-mist">Year</label>
            <input className={`field ${errors.year ? 'invalid' : ''}`} inputMode="numeric" placeholder="2026" value={d.year} onChange={(e) => set('year', e.target.value)} />
            {errors.year && <p className="mt-1.5 text-xs text-red-400">{errors.year}</p>}
          </div>
        </div>

        <div className="mt-4 space-y-4">
          {d.type === 'reklam' ? (
            <FileField
              label="Video *"
              accept="video/*"
              placeholder="YouTube / Vimeo link or uploaded file URL"
              hint="Paste a YouTube/Vimeo link, or upload an MP4 (max 50 MB)."
              value={d.video_url || ''}
              onChange={(v) => set('video_url', v)}
              error={errors.video_url}
            />
          ) : (
            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-mist">Website URL</label>
              <input
                className={`field ${errors.website_url ? 'invalid' : ''}`}
                placeholder="https://client-website.com"
                value={d.website_url || ''}
                onChange={(e) => set('website_url', e.target.value)}
              />
              {errors.website_url && <p className="mt-1.5 text-xs text-red-400">{errors.website_url}</p>}
            </div>
          )}
          <FileField
            label={d.type === 'reklam' ? 'Cover image (optional)' : 'Screenshot (optional)'}
            accept="image/*"
            placeholder="Image URL or upload"
            hint={d.type === 'website' ? 'If empty, a live screenshot of the URL is generated automatically.' : 'If empty, the video frame is used.'}
            value={d.thumbnail_url || ''}
            onChange={(v) => set('thumbnail_url', v)}
          />
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <button
            type="button"
            onClick={() => set('is_private', !d.is_private)}
            className={`flex items-center justify-center gap-2 rounded-2xl border py-3 text-sm font-medium transition ${
              d.is_private ? 'border-bone bg-bone text-ink' : 'border-bone/10 text-bone/70'
            }`}
          >
            {d.is_private ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            {d.is_private ? 'Private (admin only)' : 'Public'}
          </button>
          <button
            type="button"
            onClick={() => set('featured', !d.featured)}
            className={`flex items-center justify-center gap-2 rounded-2xl border py-3 text-sm font-medium transition ${
              d.featured ? 'border-tiger bg-tiger/15 text-tiger' : 'border-bone/10 text-bone/70'
            }`}
          >
            <Star className={`h-4 w-4 ${d.featured ? 'fill-tiger' : ''}`} /> Featured
          </button>
          <div className="flex items-center gap-2 rounded-2xl border border-bone/10 px-3">
            <span className="text-xs text-mist">Order</span>
            <input className="w-full bg-transparent py-3 text-sm outline-none" inputMode="numeric" value={d.sort_order} onChange={(e) => set('sort_order', e.target.value.replace(/[^\d-]/g, ''))} />
          </div>
        </div>

        {apiError && <p className="mt-5 rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-300">{apiError}</p>}

        <div className="mt-8 flex justify-end gap-3">
          <button type="button" onClick={onClose} className="rounded-full border border-bone/15 px-6 py-3 text-sm hover:border-bone/40">
            Cancel
          </button>
          <button type="submit" disabled={saving} className="flex items-center gap-2 rounded-full bg-tiger px-7 py-3 text-sm font-semibold text-ink hover:bg-amber disabled:opacity-60">
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            {initial ? 'Save changes' : 'Add project'}
          </button>
        </div>
      </motion.form>
    </motion.div>
  );
}
