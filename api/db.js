const SUPABASE_URL = "https://qzcgnvxooiyaigoigmx.supabase.co";
const SUPABASE_KEY = "sb_publishable_h-E4DgrUMP-aCypmTudong_tigyV3j_";
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  const table = req.query.table;
  if (!table) return res.status(400).json({ error: 'no table' });
  let url = `${SUPABASE_URL}/rest/v1/${table}`;
  if (req.method === 'GET') {
    url += '?select=*&order=created_at.desc';
  } else if (req.method === 'PATCH' || req.method === 'DELETE') {
    url += '?id=eq.' + req.query.id;
  } else {
    url += '?select=*';
  }
  const headers = { 'apikey': SUPABASE_KEY, 'Authorization': 'Bearer ' + SUPABASE_KEY, 'Content-Type': 'application/json', 'Prefer': 'return=representation' };
  try {
    const r = await fetch(url, { method: req.method, headers, body: ['POST','PATCH'].includes(req.method) ? JSON.stringify(req.body) : undefined });
    const text = await r.text();
    let data; try { data = JSON.parse(text); } catch { data = text; }
    return res.status(r.status).json(data);
  } catch (e) { return res.status(500).json({ error: String(e) }); }
}
