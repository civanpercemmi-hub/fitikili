// Yuvamız / FİTİKİLİ ortak veri eşitleme (Vercel Serverless + Upstash Redis REST)
const crypto = require('crypto');
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOK = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const PARTS = ['mutlu', 'sevgi', 'shared', 'market', 'goals', 'trips'];

async function cmd(args) {
  const r = await fetch(URL_, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + TOK, 'Content-Type': 'application/json' },
    body: JSON.stringify(args),
  });
  const j = await r.json();
  if (!r.ok || j.error) throw new Error(j.error || 'redis');
  return j.result;
}
const ns = (code) =>
  'fitikili:' + crypto.createHash('sha256').update('fitikili|' + code).digest('hex').slice(0, 32);

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!URL_ || !TOK) return res.status(503).json({ error: 'not_configured' });
  try {
    if (req.method === 'GET') {
      const c = String((req.query && req.query.c) || '').trim().toLowerCase();
      if (c.length < 6) return res.status(400).json({ error: 'bad_code' });
      const base = ns(c);
      const vals = await cmd(['MGET', ...PARTS.map((p) => base + ':' + p)]);
      const out = {};
      PARTS.forEach((p, i) => { out[p] = vals[i] ? JSON.parse(vals[i]) : null; });
      return res.status(200).json(out);
    }
    if (req.method === 'POST') {
      const b = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
      const c = String(b.c || '').trim().toLowerCase();
      if (c.length < 6 || !PARTS.includes(b.p) || typeof b.ts !== 'number' || !b.data || typeof b.data !== 'object')
        return res.status(400).json({ error: 'bad_request' });
      const s = JSON.stringify({ ts: b.ts, data: b.data });
      if (s.length > 200000) return res.status(413).json({ error: 'too_big' });
      const key = ns(c) + ':' + b.p;
      const cur = await cmd(['GET', key]);
      if (cur) {
        const o = JSON.parse(cur);
        if (o.ts > b.ts) return res.status(200).json({ ok: false, ts: o.ts });
      }
      await cmd(['SET', key, s]);
      return res.status(200).json({ ok: true, ts: b.ts });
    }
    return res.status(405).json({ error: 'method' });
  } catch (e) {
    return res.status(500).json({ error: 'server' });
  }
};
