import { cachedConfig, getSupabase } from './supabase';

const isMobile = () => /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);

export function googleAvailable() {
  return !!(cachedConfig?.googleClientId && cachedConfig?.googleProxy);
}

function buildGoogleUrl(appName: string) {
  const c = cachedConfig;
  if (!c?.googleClientId || !c.googleProxy) return null;
  const state = btoa(
    JSON.stringify({ origin: window.location.origin, appName, supabaseUrl: c.url, supabaseAnonKey: c.anonKey })
  );
  return `https://accounts.google.com/o/oauth2/v2/auth?client_id=${c.googleClientId}&redirect_uri=${encodeURIComponent(
    c.googleProxy
  )}&response_type=code&scope=openid%20email%20profile&prompt=select_account&state=${encodeURIComponent(state)}`;
}

export function signInWithGoogle(appName = 'Shad') {
  const url = buildGoogleUrl(appName);
  if (!url) {
    console.warn('[google-auth] Missing Google client configuration');
    return;
  }
  const popup = window.open(url, 'google-auth', isMobile() ? '' : 'width=500,height=600');
  const handler = async (event: MessageEvent) => {
    if (event.source !== popup) return;
    if (event.data?.type === 'google-auth-denied') {
      window.removeEventListener('message', handler);
      return;
    }
    if (event.data?.type !== 'google-auth-success') return;
    window.removeEventListener('message', handler);
    const { access_token, refresh_token } = event.data;
    const sb = await getSupabase();
    const { error } = await sb.auth.setSession({ access_token, refresh_token });
    if (error) console.error('[google-auth] setSession failed:', error.message);
  };
  window.addEventListener('message', handler);
}

export async function handleGoogleRedirect() {
  const fragment = new URLSearchParams(window.location.hash.slice(1));
  if (!fragment.has('google_auth_popup')) return;
  const sb = await getSupabase();
  const { data, error } = await sb.auth.getSession();
  if (error || !data.session) {
    console.error('[google-auth] redirect sign-in failed:', error?.message);
    return;
  }
  window.close();
}
