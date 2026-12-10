import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ExternalLink, Eye, EyeOff, Film, Globe, Inbox, LogOut, Pencil, Phone, Plus, Star, Trash2, LayoutGrid } from 'lucide-react';
import { api } from '../lib/api';
import type { Project, ProjectType } from '../lib/types';
import { siteThumb, videoThumb, parseVideo } from '../lib/media';
import { useAuth } from '../contexts/AuthContext';
import Loader from '../components/Loader';
import ProjectForm from '../components/admin/ProjectForm';
import SettingsEditor from '../components/admin/SettingsEditor';
import MessagesInbox from '../components/admin/MessagesInbox';

type Tab = 'projects' | 'contact' | 'messages';

function Thumb({ p }: { p: Project }) {
  const img = p.type === 'website' ? siteThumb(p.website_url, p.thumbnail_url) : videoThumb(p.video_url, p.thumbnail_url);
  if (img) return <img src={img} alt="" className="h-full w-full object-cover object-top" loading="lazy" />;
  const src = p.video_url ? parseVideo(p.video_url) : null;
  if (src?.kind === 'file') return <video src={`${src.url}#t=0.5`} muted preload="metadata" className="h-full w-full object-cover" />;
  return <div className="grid h-full place-items-center text-bone/30">{p.type === 'website' ? <Globe /> : <Film />}</div>;
}

export default function AdminDashboard() {
  const { user, signOut } = useAuth();
  const [tab, setTab] = useState<Tab>('projects');
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<'all' | ProjectType | 'private'>('all');
  const [editing, setEditing] = useState<Project | null>(null);
  const [creating, setCreating] = useState<ProjectType | null>(null);
  const [unread, setUnread] = useState(0);

  const fetchProjects = useCallback(async () => {
    try {
      setProjects(await api<Project[]>('/api/projects'));
      setError('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load projects');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProjects();
    api<{ is_read: boolean }[]>('/api/messages')
      .then((m) => setUnread(m.filter((x) => !x.is_read).length))
      .catch(() => {});
  }, [fetchProjects]);

  const list = useMemo(() => {
    if (filter === 'all') return projects;
    if (filter === 'private') return projects.filter((p) => p.is_private);
    return projects.filter((p) => p.type === filter);
  }, [projects, filter]);

  const update = async (p: Project, patch: Partial<Project>) => {
    try {
      await api('/api/projects', { method: 'PUT', body: { id: p.id, ...patch } });
      fetchProjects();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Update failed');
    }
  };
  const remove = async (p: Project) => {
    if (!confirm(`Delete "${p.title_en}"? This cannot be undone.`)) return;
    try {
      await api('/api/projects', { method: 'DELETE', body: { id: p.id } });
      fetchProjects();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Delete failed');
    }
  };

  const counts = {
    all: projects.length,
    reklam: projects.filter((p) => p.type === 'reklam').length,
    website: projects.filter((p) => p.type === 'website').length,
    private: projects.filter((p) => p.is_private).length,
  };

  const tabs: { k: Tab; label: string; icon: typeof Film; badge?: number }[] = [
    { k: 'projects', label: 'Projects', icon: LayoutGrid },
    { k: 'contact', label: 'Contact info', icon: Phone },
    { k: 'messages', label: 'Messages', icon: Inbox, badge: unread },
  ];

  return (
    <div dir="ltr" className="min-h-screen bg-ink text-bone" style={{ fontFamily: 'Manrope, sans-serif' }}>
      <header className="sticky top-0 z-40 border-b border-bone/10 bg-ink/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3 md:px-8">
          <Link to="/" className="flex items-center gap-3">
            <img src="/brand/tiger.png" alt="Shad" className="h-10 w-10" />
            <div className="hidden sm:block">
              <img src="/brand/shad-light.png" alt="SHAD" className="h-4" />
              <p className="mt-1 text-[10px] uppercase tracking-[0.3em] text-tiger">Admin dashboard</p>
            </div>
          </Link>
          <div className="flex items-center gap-2">
            <span className="hidden text-sm text-mist md:inline">{user?.email}</span>
            <Link to="/" className="flex items-center gap-2 rounded-full border border-bone/15 px-4 py-2 text-sm hover:border-tiger hover:text-tiger">
              <ExternalLink className="h-4 w-4" /> <span className="hidden sm:inline">View site</span>
            </Link>
            <button onClick={signOut} className="flex items-center gap-2 rounded-full bg-bone px-4 py-2 text-sm font-semibold text-ink hover:bg-tiger">
              <LogOut className="h-4 w-4" /> <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-10 md:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="mb-2 text-xs uppercase tracking-[0.3em] text-tiger">Welcome back</p>
            <h1 className="text-4xl font-semibold md:text-5xl" style={{ fontFamily: '"Bodoni Moda", serif' }}>
              Studio control room
            </h1>
          </div>
          {tab === 'projects' && (
            <div className="flex gap-2">
              <button onClick={() => setCreating('reklam')} className="flex items-center gap-2 rounded-full bg-tiger px-5 py-3 text-sm font-semibold text-ink hover:bg-amber">
                <Plus className="h-4 w-4" /> Reklam
              </button>
              <button onClick={() => setCreating('website')} className="flex items-center gap-2 rounded-full border border-bone/20 px-5 py-3 text-sm font-semibold hover:border-bone">
                <Plus className="h-4 w-4" /> Website
              </button>
            </div>
          )}
        </div>

        <div className="mb-8 flex gap-1 overflow-x-auto rounded-full border border-bone/10 bg-ink-2 p-1 sm:inline-flex">
          {tabs.map((t) => (
            <button
              key={t.k}
              onClick={() => setTab(t.k)}
              className={`relative flex shrink-0 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition ${tab === t.k ? 'text-ink' : 'text-bone/70 hover:text-bone'}`}
            >
              {tab === t.k && <motion.span layoutId="admin-tab" className="absolute inset-0 rounded-full bg-bone" />}
              <t.icon className="relative h-4 w-4" />
              <span className="relative">{t.label}</span>
              {!!t.badge && <span className="relative rounded-full bg-tiger px-1.5 text-[10px] font-bold text-ink">{t.badge}</span>}
            </button>
          ))}
        </div>

        {tab === 'projects' && (
          <>
            <div className="mb-6 flex flex-wrap gap-2">
              {(
                [
                  ['all', 'All'],
                  ['reklam', 'Reklams'],
                  ['website', 'Websites'],
                  ['private', 'Private only'],
                ] as const
              ).map(([k, l]) => (
                <button
                  key={k}
                  onClick={() => setFilter(k)}
                  className={`rounded-full border px-4 py-2 text-sm transition ${filter === k ? 'border-tiger bg-tiger/10 text-tiger' : 'border-bone/10 text-bone/60 hover:text-bone'}`}
                >
                  {l} <span className="opacity-60">({counts[k]})</span>
                </button>
              ))}
            </div>
            {error && <p className="mb-4 rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</p>}
            {loading ? (
              <Loader />
            ) : list.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-bone/15 py-20 text-center text-mist">No projects here yet.</div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {list.map((p) => (
                  <motion.div layout key={p.id} className="group overflow-hidden rounded-3xl border border-bone/10 bg-ink-2">
                    <div className="relative aspect-video overflow-hidden bg-ink-3">
                      <Thumb p={p} />
                      <div className="absolute left-3 top-3 flex gap-1.5">
                        <span className="flex items-center gap-1 rounded-full bg-ink/80 px-2.5 py-1 text-xs backdrop-blur">
                          {p.type === 'reklam' ? <Film className="h-3 w-3" /> : <Globe className="h-3 w-3" />}
                          {p.type === 'reklam' ? 'Reklam' : 'Website'}
                        </span>
                        {p.is_private && (
                          <span className="flex items-center gap-1 rounded-full bg-bone px-2.5 py-1 text-xs font-semibold text-ink">
                            <EyeOff className="h-3 w-3" /> Private
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="p-5">
                      <h3 className="truncate text-lg font-semibold">{p.title_en}</h3>
                      <p className="mt-1 truncate text-sm text-mist">{[p.client, p.category, p.year].filter(Boolean).join(' · ') || '—'}</p>
                      <div className="mt-4 flex items-center gap-2">
                        <button
                          onClick={() => update(p, { is_private: !p.is_private })}
                          title={p.is_private ? 'Make public' : 'Make private (admin only)'}
                          className={`flex flex-1 items-center justify-center gap-1.5 rounded-full border py-2 text-xs font-medium transition ${
                            p.is_private ? 'border-bone bg-bone text-ink' : 'border-bone/10 hover:border-bone/30'
                          }`}
                        >
                          {p.is_private ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                          {p.is_private ? 'Private' : 'Public'}
                        </button>
                        <button
                          onClick={() => update(p, { featured: !p.featured })}
                          title="Toggle featured"
                          className={`grid h-9 w-9 place-items-center rounded-full border transition ${p.featured ? 'border-tiger text-tiger' : 'border-bone/10 text-bone/50 hover:text-bone'}`}
                        >
                          <Star className={`h-4 w-4 ${p.featured ? 'fill-tiger' : ''}`} />
                        </button>
                        <button onClick={() => setEditing(p)} title="Edit" className="grid h-9 w-9 place-items-center rounded-full border border-bone/10 hover:border-tiger hover:text-tiger">
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button onClick={() => remove(p)} title="Delete" className="grid h-9 w-9 place-items-center rounded-full border border-bone/10 hover:border-red-500 hover:text-red-400">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </>
        )}

        {tab === 'contact' && <SettingsEditor />}
        {tab === 'messages' && <MessagesInbox onCount={setUnread} />}
      </main>

      <AnimatePresence>
        {(editing || creating) && (
          <ProjectForm
            key={editing?.id ?? `new-${creating}`}
            initial={editing}
            defaultType={creating || 'reklam'}
            onClose={() => {
              setEditing(null);
              setCreating(null);
            }}
            onSaved={() => {
              setEditing(null);
              setCreating(null);
              fetchProjects();
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
