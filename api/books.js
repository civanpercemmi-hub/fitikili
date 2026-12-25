// Yuvamız: kitap arama (Open Library, anahtar gerekmez)
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const q = String((req.query && req.query.q) || '').trim().slice(0, 100);
  const c = String((req.query && req.query.c) || '').trim();
  if (q.length < 2 || c.length < 6) return res.status(400).json({ error: 'bad_request' });
  try {
    const u = new URL('https://openlibrary.org/search.json');
    u.searchParams.set('q', q);
    u.searchParams.set('limit', '10');
    u.searchParams.set('fields', 'key,title,author_name,first_publish_year,cover_i');
    const r = await fetch(u, { headers: { 'User-Agent': 'Yuvamiz/1.0 (kisisel uygulama)' } });
    if (!r.ok) return res.status(502).json({ error: 'upstream' });
    const j = await r.json();
    const results = (j.docs || []).slice(0, 8).map((x) => ({
      id: x.key || '',
      t: x.title || '',
      y: x.first_publish_year ? String(x.first_publish_year) : '',
      sub: (x.author_name || []).slice(0, 2).join(', '),
      img: x.cover_i ? 'https://covers.openlibrary.org/b/id/' + x.cover_i + '-M.jpg' : '',
    })).filter((x) => x.t);
    res.setHeader('Cache-Control', 's-maxage=3600');
    return res.status(200).json({ results });
  } catch (e) {
    return res.status(500).json({ error: 'server' });
  }
};
