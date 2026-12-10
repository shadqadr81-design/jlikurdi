import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { getSupabase } from '../lib/supabase';

type AuthCtx = {
  user: User | null;
  session: Session | null;
  isAdmin: boolean;
  loading: boolean;
  signOut: () => Promise<void>;
  refreshAdmin: () => Promise<boolean>;
};

const AuthContext = createContext<AuthCtx>({
  user: null,
  session: null,
  isAdmin: false,
  loading: true,
  signOut: async () => {},
  refreshAdmin: async () => false,
});

async function checkAdmin(session: Session | null): Promise<boolean> {
  if (!session) return false;
  try {
    const r = await fetch('/api/me', { headers: { Authorization: `Bearer ${session.access_token}` } });
    const j = await r.json();
    return !!j.isAdmin;
  } catch {
    return false;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsub: (() => void) | undefined;
    let alive = true;
    getSupabase()
      .then(async (sb) => {
        const { data } = await sb.auth.getSession();
        if (!alive) return;
        setSession(data.session);
        setIsAdmin(await checkAdmin(data.session));
        setLoading(false);
        const { data: sub } = sb.auth.onAuthStateChange((_e, s) => {
          setSession(s);
          checkAdmin(s).then((a) => {
            setIsAdmin(a);
            setLoading(false);
          });
        });
        unsub = () => sub.subscription.unsubscribe();
      })
      .catch(() => setLoading(false));
    return () => {
      alive = false;
      unsub?.();
    };
  }, []);

  const signOut = useCallback(async () => {
    const sb = await getSupabase();
    await sb.auth.signOut();
    setIsAdmin(false);
    setSession(null);
  }, []);

  const refreshAdmin = useCallback(async () => {
    const sb = await getSupabase();
    const { data } = await sb.auth.getSession();
    setSession(data.session);
    const a = await checkAdmin(data.session);
    setIsAdmin(a);
    return a;
  }, []);

  return (
    <AuthContext.Provider value={{ user: session?.user ?? null, session, isAdmin, loading, signOut, refreshAdmin }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
