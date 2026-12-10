import supabase from './db-client.js';
import { cors, getAdmin } from './_lib/auth.js';

const FIELDS = [
  'type', 'title_en', 'title_ku', 'title_ar', 'description_en', 'description_ku', 'description_ar',
  'client', 'category', 'year', 'video_url', 'thumbnail_url', 'website_url', 'is_private', 'featured', 'sort_order',
];

function clean(body) {
  const out = {};
  for (const f of FIELDS) {
    if (body[f] === undefined) continue;
    let v = body[f];
    if (typeof v === 'string') v = v.trim();
    if (v === '' && !['title_en', 'type'].includes(f)) v = null;
    if (f === 'year' || f === 'sort_order') v = v === null ? (f === 'sort_order' ? 0 : null) : parseInt(v, 10) || 0;
    if (f === 'is_private' || f === 'featured') v = !!v;
    out[f] = v;
  }
  return out;
}

export default async function handler(req, res) {
  cors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    const admin = await getAdmin(req);

    if (req.method === 'GET') {
      let q = supabase
        .from('projects')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: false });
      if (!admin) q = q.eq('is_private', false);
      if (req.query.type) q = q.eq('type', req.query.type);
      const { data, error } = await q;
      if (error) throw error;
      return res.status(200).json(data);
    }

    if (!admin) return res.status(401).json({ error: 'Admin access required' });

    if (req.method === 'POST') {
      const row = clean(req.body || {});
      if (!row.title_en) return res.status(400).json({ error: 'English title is required' });
      if (!['reklam', 'website'].includes(row.type)) return res.status(400).json({ error: 'Type must be reklam or website' });
      if (row.type === 'reklam' && !row.video_url) return res.status(400).json({ error: 'A video is required for a reklam' });
      if (row.type === 'website' && !row.website_url && !row.thumbnail_url) return res.status(400).json({ error: 'A website URL or screenshot is required' });
      const { data, error } = await supabase.from('projects').insert(row).select().single();
      if (error) throw error;
      return res.status(201).json(data);
    }

    if (req.method === 'PUT') {
      const { id } = req.body || {};
      if (!id) return res.status(400).json({ error: 'id is required' });
      const row = clean(req.body);
      if ('title_en' in row && !row.title_en) return res.status(400).json({ error: 'English title is required' });
      const { data, error } = await supabase.from('projects').update(row).eq('id', id).select().single();
      if (error) throw error;
      return res.status(200).json(data);
    }

    if (req.method === 'DELETE') {
      const { id } = req.body || {};
      if (!id) return res.status(400).json({ error: 'id is required' });
      const { error } = await supabase.from('projects').delete().eq('id', id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API error:', err);
    res.status(500).json({ error: err.message });
  }
}
