import { getSupabase } from './supabase';

export async function api<T = unknown>(
  path: string,
  opts: { method?: string; body?: unknown } = {}
): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  try {
    const sb = await getSupabase();
    const { data } = await sb.auth.getSession();
    if (data.session) headers.Authorization = `Bearer ${data.session.access_token}`;
  } catch {
    /* anonymous request */
  }
  const res = await fetch(path, {
    method: opts.method || 'GET',
    headers,
    body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((json as { error?: string }).error || `Request failed (${res.status})`);
  return json as T;
}

export async function uploadMedia(file: File): Promise<string> {
  const { path, token, publicUrl } = await api<{ path: string; token: string; publicUrl: string }>('/api/upload', {
    method: 'POST',
    body: { fileName: file.name },
  });
  const sb = await getSupabase();
  const { error } = await sb.storage.from('media').uploadToSignedUrl(path, token, file, {
    contentType: file.type || undefined,
  });
  if (error) throw new Error(error.message);
  return publicUrl;
}
