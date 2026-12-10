import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useSpring } from 'framer-motion';
import { AlertTriangle, EyeOff } from 'lucide-react';
import Nav from '../components/Nav';
import Hero from '../components/Hero';
import Marquee from '../components/Marquee';
import Stats from '../components/Stats';
import Reklams from '../components/Reklams';
import Websites from '../components/Websites';
import Contact from '../components/Contact';
import Footer from '../components/Footer';
import Loader from '../components/Loader';
import { api } from '../lib/api';
import type { Project, Settings } from '../lib/types';
import { useI18n } from '../lib/i18n';
import { useAuth } from '../contexts/AuthContext';

export default function Home() {
  const { t } = useI18n();
  const { isAdmin, loading: authLoading } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  const fetchAll = useCallback(async () => {
    setError(false);
    try {
      const [p, s] = await Promise.all([api<Project[]>('/api/projects'), api<Settings>('/api/settings')]);
      setProjects(p);
      setSettings(s);
    } catch (e) {
      console.error('Fetch error:', e);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  // Refetch once auth resolves so the admin also sees private projects
  useEffect(() => {
    if (!authLoading) fetchAll();
  }, [authLoading, isAdmin, fetchAll]);

  const reklams = projects.filter((p) => p.type === 'reklam');
  const websites = projects.filter((p) => p.type === 'website');

  return (
    <div className="grain relative overflow-x-clip">
      <motion.div style={{ scaleX: progress }} className="fixed inset-x-0 top-0 z-[60] h-[3px] origin-left bg-gradient-to-r from-amber via-tiger to-ember rtl:origin-right" />
      <Nav />
      <Hero />
      <Marquee />

      {isAdmin && (
        <div className="mx-auto mt-16 max-w-7xl px-5 md:px-8">
          <Link to="/admin" className="flex items-center gap-3 rounded-2xl border border-tiger/40 bg-tiger/10 px-5 py-3 text-sm text-tiger">
            <EyeOff className="h-4 w-4" /> {t('adminView')}
          </Link>
        </div>
      )}

      {loading ? (
        <Loader label={t('loading')} />
      ) : error ? (
        <div className="mx-auto my-24 flex max-w-md flex-col items-center gap-4 rounded-3xl border border-bone/10 p-10 text-center">
          <AlertTriangle className="h-10 w-10 text-tiger" />
          <p className="text-bone/80">{t('loadError')}</p>
          <button onClick={() => { setLoading(true); fetchAll(); }} className="rounded-full bg-tiger px-6 py-2.5 font-semibold text-ink">
            {t('retry')}
          </button>
        </div>
      ) : (
        <>
          <Stats projects={projects} />
          <Reklams projects={reklams} />
          <Websites projects={websites} />
        </>
      )}
      <Contact settings={settings} />
      <Footer />
    </div>
  );
}
