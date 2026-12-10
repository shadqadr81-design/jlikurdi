import supabase from './db-client.js';
import { cors, getAdmin } from './_lib/auth.js';

export default async function handler(req, res) {
  cors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'POST') {
      const { name, email, phone, service, message } = req.body || {};
      if (!name || !String(name).trim()) return res.status(400).json({ error: 'Name is required' });
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim())) return res.status(400).json({ error: 'Valid email is required' });
      if (!message || String(message).trim().length < 5) return res.status(400).json({ error: 'Message is too short' });
      const { data, error } = await supabase
        .from('messages')
        .insert({
          name: String(name).trim().slice(0, 120),
          email: String(email).trim().slice(0, 200),
          phone: phone ? String(phone).trim().slice(0, 40) : null,
          service: service ? String(service).slice(0, 40) : null,
          message: String(message).trim().slice(0, 4000),
        })
        .select()
        .single();
      if (error) throw error;
      return res.status(201).json({ ok: true, id: data.id });
    }

    const admin = await getAdmin(req);
    if (!admin) return res.status(401).json({ error: 'Admin access required' });

    if (req.method === 'GET') {
      const { data, error } = await supabase.from('messages').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'PUT') {
      const { id, is_read } = req.body || {};
      const { data, error } = await supabase.from('messages').update({ is_read: !!is_read }).eq('id', id).select().single();
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'DELETE') {
      const { id } = req.body || {};
      const { error } = await supabase.from('messages').delete().eq('id', id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }
    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API error:', err);
    res.status(500).json({ error: err.message });
  }
}
