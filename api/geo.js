// Yuvamız: yer arama ve hava durumu (Open-Meteo, anahtar gerekmez)
const num = (v) => { const x = Number(v); return isFinite(x) ? x : null; };
const day = (v) => /^\d{4}-\d{2}-\d{2}$/.test(String(v || '')) ? String(v) : null;
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const q = req.query || {};
  const c = String(q.c || '').trim();
  if (c.length < 6) return res.status(400).json({ error: 'bad_request' });
  try {
    if (q.type === 'search') {
      const name = String(q.q || '').trim().slice(0, 60);
      if (name.length < 2) return res.status(400).json({ error: 'bad_request' });
      const u = new URL('https://geocoding-api.open-meteo.com/v1/search');
      u.searchParams.set('name', name);
      u.searchParams.set('count', '8');
      u.searchParams.set('language', 'tr');
      u.searchParams.set('format', 'json');
      const r = await fetch(u);
      if (!r.ok) return res.status(502).json({ error: 'upstream' });
      const j = await r.json();
      const results = (j.results || []).map((x) => ({
        name: x.name,
        sub: [x.admin1, x.country].filter(Boolean).join(', '),
        lat: x.latitude,
        lon: x.longitude,
      })).filter((x) => x.name && num(x.lat) != null && num(x.lon) != null);
      res.setHeader('Cache-Control', 's-maxage=3600');
      return res.status(200).json({ results });
    }
    if (q.type === 'wx') {
      const lat = num(q.lat), lon = num(q.lon), from = day(q.from), to = day(q.to);
      if (lat == null || lon == null || !from || !to || Math.abs(lat) > 90 || Math.abs(lon) > 180) return res.status(400).json({ error: 'bad_request' });
      const u = new URL('https://api.open-meteo.com/v1/forecast');
      u.searchParams.set('latitude', String(lat));
      u.searchParams.set('longitude', String(lon));
      u.searchParams.set('daily', 'weather_code,temperature_2m_max,temperature_2m_min');
      u.searchParams.set('timezone', 'auto');
      u.searchParams.set('start_date', from);
      u.searchParams.set('end_date', to);
      const r = await fetch(u);
      if (!r.ok) return res.status(502).json({ error: 'upstream' });
      const j = await r.json();
      const d = j.daily || {}, days = {};
      (d.time || []).forEach((t, i) => { days[t] = { c: d.weather_code[i], max: d.temperature_2m_max[i], min: d.temperature_2m_min[i] }; });
      res.setHeader('Cache-Control', 's-maxage=1800');
      return res.status(200).json({ days });
    }
    return res.status(400).json({ error: 'bad_request' });
  } catch (e) {
    return res.status(500).json({ error: 'server' });
  }
};
