const { sb } = require('./_db');

module.exports = async (req, res) => {
  const id = String(req.query.id || '').replace(/[^a-z0-9]/gi, '').slice(0, 32);
  const url = String(req.query.u || '');
  if (!/^https?:\/\//i.test(url)) return res.status(400).send('Bad link');
  try {
    if (id) {
      await sb('events', {
        method: 'POST',
        body: JSON.stringify({
          email_id: id,
          type: 'click',
          url: url.slice(0, 500),
          ua: String(req.headers['user-agent'] || '').slice(0, 300),
          ip: String(req.headers['x-forwarded-for'] || '').split(',')[0]
        })
      });
    }
  } catch (e) { /* still redirect */ }
  res.setHeader('Cache-Control', 'no-store');
  res.redirect(302, url);
};
