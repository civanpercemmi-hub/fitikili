// Yuvamız: film/dizi arama (TMDB). Anahtar Vercel ortam değişkeninde saklanır: TMDB_API_KEY
const KEY = process.env.TMDB_API_KEY || '';
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!KEY) return res.status(503).json({ error: 'not_configured' });
  const q = String((req.query && req.query.q) || '').trim().slice(0, 100);
  const type = (req.query && req.query.type) === 'tv' ? 'tv' : 'movie';
  const c = String((req.query && req.query.c) || '').trim();
  if (q.length < 2 || c.length < 6) return res.status(400).json({ error: 'bad_request' });
  try {
    const u = new URL('https://api.themoviedb.org/3/search/' + type);
    u.searchParams.set('query', q);
    u.searchParams.set('language', 'tr-TR');
    u.searchParams.set('include_adult', 'false');
    const headers = { Accept: 'application/json' };
    if (KEY.startsWith('eyJ')) headers.Authorization = 'Bearer ' + KEY; else u.searchParams.set('api_key', KEY);
    const r = await fetch(u, { headers });
    if (!r.ok) return res.status(502).json({ error: 'upstream' });
    const j = await r.json();
    const results = (j.results || []).slice(0, 8).map((x) => ({
      id: type + ':' + x.id,
      t: (type === 'tv' ? x.name : x.title) || '',
      y: String((type === 'tv' ? x.first_air_date : x.release_date) || '').slice(0, 4),
      sub: String(x.overview || '').slice(0, 90),
      img: x.poster_path ? 'https://image.tmdb.org/t/p/w154' + x.poster_path : '',
    })).filter((x) => x.t);
    res.setHeader('Cache-Control', 's-maxage=3600');
    return res.status(200).json({ results });
  } catch (e) {
    return res.status(500).json({ error: 'server' });
  }
};
