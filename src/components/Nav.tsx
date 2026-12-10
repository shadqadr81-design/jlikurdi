import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { LayoutDashboard, Lock, Menu, X } from 'lucide-react';
import { useI18n } from '../lib/i18n';
import { useAuth } from '../contexts/AuthContext';
import LanguageSwitcher from './LanguageSwitcher';

export default function Nav() {
  const { t } = useI18n();
  const { isAdmin } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  const links = [
    { href: '#reklams', label: t('nav.reklams') },
    { href: '#websites', label: t('nav.websites') },
    { href: '#contact', label: t('nav.contact') },
  ];

  return (
    <>
      <motion.header
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
        className="fixed inset-x-0 top-0 z-50 px-4 pt-4 md:px-8"
      >
        <nav
          className={`mx-auto flex max-w-7xl items-center justify-between rounded-full border px-3 py-2 transition-all duration-500 md:px-4 ${
            scrolled ? 'border-bone/10 bg-ink/75 shadow-2xl shadow-black/40 backdrop-blur-xl' : 'border-transparent bg-transparent'
          }`}
        >
          <a href="#top" className="group flex items-center gap-2.5" dir="ltr">
            <span className="relative grid h-10 w-10 place-items-center">
              <span className="absolute inset-0 rounded-full bg-tiger/20 blur-md transition group-hover:bg-tiger/40" />
              <img src="/brand/tiger.png" alt="Shad" className="relative h-9 w-9 object-contain transition-transform duration-500 group-hover:rotate-[-8deg] group-hover:scale-110" />
            </span>
            <img src="/brand/shad-light.png" alt="SHAD" className="h-4 w-auto md:h-5" />
          </a>

          <div className="hidden items-center gap-1 md:flex">
            {links.map((l) => (
              <a key={l.href} href={l.href} className="group relative px-4 py-2 text-sm font-medium text-bone/75 transition hover:text-bone">
                {l.label}
                <span className="absolute inset-x-4 bottom-1 h-px origin-left scale-x-0 bg-tiger transition-transform duration-300 group-hover:scale-x-100" />
              </a>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden sm:block">
              <LanguageSwitcher />
            </div>
            {isAdmin ? (
              <Link
                to="/admin"
                className="hidden items-center gap-2 rounded-full bg-tiger px-4 py-2 text-sm font-semibold text-ink transition hover:bg-amber md:flex"
              >
                <LayoutDashboard className="h-4 w-4" /> {t('nav.dashboard')}
              </Link>
            ) : (
              <Link
                to="/admin/login"
                title={t('nav.admin')}
                className="hidden h-9 w-9 place-items-center rounded-full border border-bone/10 text-bone/60 transition hover:border-tiger hover:text-tiger md:grid"
              >
                <Lock className="h-4 w-4" />
              </Link>
            )}
            <button
              onClick={() => setOpen(true)}
              className="grid h-10 w-10 place-items-center rounded-full border border-bone/15 text-bone md:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </nav>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ clipPath: 'circle(0% at 90% 5%)' }}
            animate={{ clipPath: 'circle(150% at 90% 5%)' }}
            exit={{ clipPath: 'circle(0% at 90% 5%)' }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-[70] flex flex-col bg-ink px-6 pb-10 pt-6 md:hidden"
          >
            <div className="flex items-center justify-between">
              <img src="/brand/tiger.png" alt="Shad" className="h-10 w-10" />
              <button onClick={() => setOpen(false)} className="grid h-10 w-10 place-items-center rounded-full border border-bone/15" aria-label="Close menu">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-16 flex flex-1 flex-col gap-4">
              {links.map((l, i) => (
                <motion.a
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 + i * 0.08 }}
                  className="font-display text-5xl font-semibold text-bone"
                >
                  {l.label}
                </motion.a>
              ))}
              <Link to={isAdmin ? '/admin' : '/admin/login'} className="mt-6 flex items-center gap-2 text-tiger">
                {isAdmin ? <LayoutDashboard className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
                {isAdmin ? t('nav.dashboard') : t('nav.admin')}
              </Link>
            </div>
            <LanguageSwitcher compact />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
