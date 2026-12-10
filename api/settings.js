import supabase from './db-client.js';
import { cors, getAdmin } from './_lib/auth.js';

const FIELDS = [
  'phone', 'whatsapp', 'email', 'instagram', 'facebook', 'tiktok', 'youtube',
  'address_en', 'address_ku', 'address_ar', 'hours_en', 'hours_ku', 'hours_ar', 'map_url',
];

export default async function handler(req, res) {
  cors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { data, error } = await supabase.from('site_settings').select('*').eq('id', 1).maybeSingle();
      if (error) throw error;
      return res.status(200).json(data || {});
    }

    if (req.method === 'PUT') {
      const admin = await getAdmin(req);
      if (!admin) return res.status(401).json({ error: 'Admin access required' });
      const body = req.body || {};
      const row = { id: 1, updated_at: new Date().toISOString() };
      for (const f of FIELDS) {
        if (body[f] !== undefined) row[f] = typeof body[f] === 'string' ? body[f].trim() || null : body[f];
      }
      if (row.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.email)) {
        return res.status(400).json({ error: 'Please enter a valid email' });
      }
      const { data, error } = await supabase.from('site_settings').upsert(row).select().single();
      if (error) throw error;
      return res.status(200).json(data);
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API error:', err);
    res.status(500).json({ error: err.message });
  }
}
