const crypto = require('crypto');
const { sb, REP } = require('./_db');

const GIF = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');
const OK_EMAIL = /^[^\s@{}%<>]+@[^\s@{}%<>]+\.[^\s@{}%<>]+$/;

module.exports = async (req, res) => {
  const id = String(req.query.id || '').replace(/[^a-z0-9]/gi, '').slice(0, 32);
  const rcpt = String(req.query.r || '').toLowerCase().trim().slice(0, 200);
  res.setHeader('Content-Type', 'image/gif');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
  try {
    if (id) {
      const rows = await sb(`emails?id=eq.${id}&select=created_at,subject,recipient`, REP);
      const row = rows && rows[0];
      const ua = String(req.headers['user-agent'] || '').slice(0, 300);
      const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0];
      if (row && row.recipient === '*batch') {
        // Mergo template: one pixel for the whole campaign, recipient comes from the merge field
        let target = id;
        if (OK_EMAIL.test(rcpt)) {
          target = id + 'zz' + crypto.createHash('sha1').update(rcpt).digest('hex').slice(0, 10);
          await sb('emails?on_conflict=id', {
            method: 'POST',
            headers: { Prefer: 'resolution=ignore-duplicates,return=minimal' },
            body: JSON.stringify({ id: target, subject: row.subject, recipient: rcpt })
          });
        }
        await sb('events', { method: 'POST', body: JSON.stringify({ email_id: target, type: 'open', ua, ip }) });
      } else if (row && Date.now() - new Date(row.created_at).getTime() > 20000) {
        // Ignore the first 20 seconds: that is the sender's own copy loading
        await sb('events', { method: 'POST', body: JSON.stringify({ email_id: id, type: 'open', ua, ip }) });
      }
    }
  } catch (e) { /* never break the image */ }
  res.status(200).send(GIF);
};
