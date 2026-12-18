const { sb, isAdmin } = require('./_db');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).end();
  if (!isAdmin(req)) return res.status(401).json({ error: 'Wrong admin key' });
  let b = req.body || {};
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = {}; } }
  let id = String(b.id || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 24);
  if (id.length < 8) id = Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 8);
  try {
    await sb('emails', {
      method: 'POST',
      body: JSON.stringify({
        id,
        subject: String(b.subject || '').slice(0, 300),
        recipient: String(b.recipient || '').slice(0, 300)
      })
    });
    res.status(200).json({ id });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
