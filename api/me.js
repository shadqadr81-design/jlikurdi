import { cors, getAdmin } from './_lib/auth.js';

export default async function handler(req, res) {
  cors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();
  try {
    const admin = await getAdmin(req);
    return res.status(200).json({ isAdmin: !!admin, email: admin?.email || null });
  } catch (err) {
    console.error('API error:', err);
    res.status(500).json({ error: err.message });
  }
}
