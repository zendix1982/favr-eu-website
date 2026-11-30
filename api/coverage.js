import { apiKey, listAllContacts } from './_lib/resend.js';
import { toEntry, cityCounts } from './_lib/contacts.js';

// Public per-city counts for the map. Reading every contact is slow once the list grows, so the
// result is cached in memory (per instance) and at Vercel's edge, which serves the last result
// while it refreshes in the background.
let cache = { at: 0, body: null };
const TTL = 10 * 60 * 1000;

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).end();
  if (!apiKey()) return res.status(503).json({ error: 'Unavailable' });
  res.setHeader('Cache-Control', 'public, s-maxage=600, stale-while-revalidate=3600');
  if (cache.body && Date.now() - cache.at < TTL) return res.status(200).json(cache.body);
  try {
    const entries = (await listAllContacts()).map(toEntry).filter(Boolean);
    const cities = [...cityCounts(entries).values()].map(g => ({ country: g.country, city: g.city, rider: g.rider, partner: g.partner }));
    cache = { at: Date.now(), body: { cities } };
    return res.status(200).json(cache.body);
  } catch (error) {
    console.error('Coverage', String(error));
    if (cache.body) return res.status(200).json(cache.body);
    return res.status(502).json({ error: 'Data unavailable' });
  }
}
