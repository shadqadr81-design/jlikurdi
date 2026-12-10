import supabase from './db-client.js';
import { cors, getAdmin } from './_lib/auth.js';

// Returns a signed upload URL so large videos go straight from the browser to storage.
export default async function handler(req, res) {
  cors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const admin = await getAdmin(req);
    if (!admin) return res.status(401).json({ error: 'Admin access required' });
    const { fileName = 'file' } = req.body || {};
    const ext = (String(fileName).split('.').pop() || 'bin').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 6);
    const path = `${new Date().getFullYear()}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { data, error } = await supabase.storage.from('media').createSignedUploadUrl(path);
    if (error) throw error;
    const { data: pub } = supabase.storage.from('media').getPublicUrl(path);
    return res.status(200).json({ path, token: data.token, publicUrl: pub.publicUrl });
  } catch (err) {
    console.error('API error:', err);
    res.status(500).json({ error: err.message });
  }
}
