import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export type AppConfig = { url: string; anonKey: string; googleClientId?: string; googleProxy?: string };

let cfgPromise: Promise<AppConfig> | null = null;
let clientPromise: Promise<SupabaseClient> | null = null;
export let cachedConfig: AppConfig | null = null;

export function getConfig(): Promise<AppConfig> {
  if (!cfgPromise) {
    cfgPromise = (async () => {
      const env = import.meta.env as Record<string, string | undefined>;
      const url = env.VITE_SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL;
      const anonKey = env.VITE_SUPABASE_ANON_KEY || env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
      const g = env.VITE_GOOGLE_CLIENT_ID;
      const p = env.VITE_GOOGLE_AUTH_PROXY;
      let cfg: AppConfig;
      if (url && anonKey && g && p) {
        cfg = { url, anonKey, googleClientId: g, googleProxy: p };
      } else {
        let remote: Partial<AppConfig> = {};
        try {
          const r = await fetch('/api/config');
          remote = await r.json();
        } catch {
          remote = {};
        }
        cfg = {
          url: url || remote.url || '',
          anonKey: anonKey || remote.anonKey || '',
          googleClientId: g || remote.googleClientId,
          googleProxy: p || remote.googleProxy,
        };
      }
      cachedConfig = cfg;
      return cfg;
    })();
  }
  return cfgPromise;
}

export function getSupabase(): Promise<SupabaseClient> {
  if (!clientPromise) {
    clientPromise = getConfig().then((c) => createClient(c.url, c.anonKey));
  }
  return clientPromise;
}
