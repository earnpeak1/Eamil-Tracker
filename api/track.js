const { sb, REP } = require('./_db');

const GIF = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');

module.exports = async (req, res) => {
  const id = String(req.query.id || '').replace(/[^a-z0-9]/gi, '').slice(0, 32);
  res.setHeader('Content-Type', 'image/gif');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
  try {
    if (id) {
      const rows = await sb(`emails?id=eq.${id}&select=created_at`, REP);
      // Ignore the first 20 seconds: that is the sender's own copy loading
      if (rows && rows[0] && Date.now() - new Date(rows[0].created_at).getTime() > 20000) {
        await sb('events', {
          method: 'POST',
          body: JSON.stringify({
            email_id: id,
            type: 'open',
            ua: String(req.headers['user-agent'] || '').slice(0, 300),
            ip: String(req.headers['x-forwarded-for'] || '').split(',')[0]
          })
        });
      }
    }
  } catch (e) { /* never break the image */ }
  res.status(200).send(GIF);
};
