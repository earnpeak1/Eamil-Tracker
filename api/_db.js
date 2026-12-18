const BASE = process.env.SUPABASE_URL;
const KEY = process.env.SUPABASE_KEY;

async function sb(path, opts = {}) {
  const r = await fetch(`${BASE}/rest/v1/${path}`, {
    ...opts,
    headers: {
      apikey: KEY,
      Authorization: `Bearer ${KEY}`,
      'Content-Type': 'application/json',
      Prefer: 'return=minimal',
      ...(opts.headers || {})
    }
  });
  const t = await r.text();
  if (!r.ok) throw new Error(t || `Supabase error ${r.status}`);
  return t ? JSON.parse(t) : null;
}

function isAdmin(req) {
  const k = req.headers['x-admin-key'];
  return !!k && k === process.env.ADMIN_KEY;
}

const REP = { headers: { Prefer: 'return=representation' } };

module.exports = { sb, isAdmin, REP };
