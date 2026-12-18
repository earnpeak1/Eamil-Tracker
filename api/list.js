const { sb, isAdmin, REP } = require('./_db');

module.exports = async (req, res) => {
  if (!isAdmin(req)) return res.status(401).json({ error: 'Wrong admin key' });
  const limit = Math.min(parseInt(req.query.limit, 10) || 200, 500);
  try {
    const emails = await sb(`emails?select=*&order=created_at.desc&limit=${limit}`, REP);
    const events = await sb('events?select=email_id,type,url,ua,created_at&order=created_at.desc&limit=3000', REP);
    const map = {};
    emails.forEach(e => { map[e.id] = { ...e, opens: 0, clicks: 0, last_open: null, events: [] }; });
    events.forEach(ev => {
      const m = map[ev.email_id];
      if (!m) return;
      if (ev.type === 'open') { m.opens++; if (!m.last_open) m.last_open = ev.created_at; }
      if (ev.type === 'click') m.clicks++;
      if (m.events.length < 12) m.events.push(ev);
    });
    res.status(200).json(emails.map(e => map[e.id]));
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
