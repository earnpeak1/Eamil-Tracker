const { sb, isAdmin, REP } = require('./_db');

// Light endpoint: only events newer than ?since=, plus subject/recipient of those emails.
module.exports = async (req, res) => {
  if (!isAdmin(req)) return res.status(401).json({ error: 'Wrong admin key' });
  const since = new Date(String(req.query.since || ''));
  const iso = isNaN(since) ? new Date(Date.now() - 15 * 60000).toISOString() : since.toISOString();
  try {
    const events = await sb(
      `events?created_at=gt.${encodeURIComponent(iso)}&select=email_id,type,created_at&order=created_at.asc&limit=200`, REP) || [];
    const ids = [...new Set(events.map(e => String(e.email_id).replace(/[^a-z0-9]/gi, '')))];
    const emails = {};
    if (ids.length) {
      const rows = await sb(`emails?id=in.(${ids.join(',')})&select=id,subject,recipient`, REP) || [];
      rows.forEach(r => { emails[r.id] = { subject: r.subject, recipient: r.recipient }; });
    }
    res.status(200).json({ events, emails });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
