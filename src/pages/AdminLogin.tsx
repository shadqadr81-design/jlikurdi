import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Loader2, Lock, Mail, ShieldCheck } from 'lucide-react';
import { getConfig, getSupabase } from '../lib/supabase';
import { googleAvailable, signInWithGoogle } from '../lib/googleAuth';
import { useAuth } from '../contexts/AuthContext';
import HeroScene from '../components/HeroScene';

export default function AdminLogin() {
  const nav = useNavigate();
  const { isAdmin, user, loading, refreshAdmin, signOut } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [googleReady, setGoogleReady] = useState(false);

  useEffect(() => {
    getConfig().then(() => setGoogleReady(googleAvailable()));
  }, []);

  useEffect(() => {
    if (!loading && isAdmin) nav('/admin', { replace: true });
  }, [loading, isAdmin, nav]);

  useEffect(() => {
    if (!loading && user && !isAdmin) setError(`${user.email} is not an admin account.`);
  }, [loading, user, isAdmin]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError('Please enter a valid email.');
    if (password.length < 6) return setError('Password must be at least 6 characters.');
    setBusy(true);
    try {
      const sb = await getSupabase();
      const { error: err } = await sb.auth.signInWithPassword({ email: email.trim(), password });
      if (err) throw err;
      const ok = await refreshAdmin();
      if (!ok) {
        await signOut();
        setError('This account does not have admin access.');
      } else nav('/admin', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign in failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div dir="ltr" className="relative flex min-h-screen items-center justify-center overflow-hidden bg-ink px-4 py-12" style={{ fontFamily: 'Manrope, sans-serif' }}>
      <HeroScene />
      <div className="absolute inset-0 bg-ink/50" />
      <Link to="/" className="absolute left-5 top-5 z-10 flex items-center gap-2 text-sm text-bone/70 hover:text-tiger">
        <ArrowLeft className="h-4 w-4" /> Back to site
      </Link>
      <motion.div
        initial={{ opacity: 0, y: 40, rotateX: 20 }}
        animate={{ opacity: 1, y: 0, rotateX: 0 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformPerspective: 1200 }}
        className="relative z-10 w-full max-w-md rounded-[28px] border border-bone/10 bg-ink-2/80 p-8 shadow-2xl shadow-black/60 backdrop-blur-xl md:p-10"
      >
        <div className="mb-8 flex flex-col items-center text-center">
          <motion.img
            src="/brand/tiger.png"
            alt="Shad"
            className="mb-5 h-20 w-20 drop-shadow-[0_10px_30px_rgba(255,107,26,0.5)]"
            animate={{ rotateY: [0, 12, 0, -12, 0] }}
            transition={{ duration: 8, repeat: Infinity }}
          />
          <img src="/brand/shad-light.png" alt="SHAD" className="h-6" />
          <p className="label mt-4 flex items-center gap-2 text-tiger" style={{ fontFamily: 'JetBrains Mono, monospace', letterSpacing: '0.28em' }}>
            <ShieldCheck className="h-3.5 w-3.5" /> Admin Area
          </p>
        </div>

        <form onSubmit={submit} className="space-y-4" noValidate>
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-mist" />
            <input type="email" autoComplete="email" className="field !pl-11" placeholder="Admin email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-mist" />
            <input
              type="password"
              autoComplete="current-password"
              className="field !pl-11"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          {error && <p className="rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</p>}
          <button
            type="submit"
            disabled={busy}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-tiger py-3.5 font-semibold text-ink transition hover:bg-amber disabled:opacity-60"
          >
            {busy && <Loader2 className="h-4 w-4 animate-spin" />} Sign in
          </button>
        </form>

        {googleReady && (
          <>
            <div className="my-6 flex items-center gap-4 text-xs text-mist">
              <span className="h-px flex-1 bg-bone/10" /> or <span className="h-px flex-1 bg-bone/10" />
            </div>
            <button
              onClick={() => signInWithGoogle('Shad Admin')}
              className="flex w-full items-center justify-center gap-3 rounded-full border border-bone/15 py-3.5 font-medium text-bone transition hover:border-bone/40 hover:bg-bone/5"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24">
                <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.24 1.4-1.7 4.1-5.5 4.1-3.3 0-6-2.7-6-6.1s2.7-6.1 6-6.1c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.4 14.6 2.4 12 2.4 6.7 2.4 2.4 6.7 2.4 12s4.3 9.6 9.6 9.6c5.5 0 9.2-3.9 9.2-9.4 0-.6-.1-1.1-.2-1.6H12z" />
              </svg>
              Continue with Google
            </button>
          </>
        )}
        <p className="mt-6 text-center text-xs text-mist">Only authorised admin accounts can access the dashboard.</p>
      </motion.div>
    </div>
  );
}
