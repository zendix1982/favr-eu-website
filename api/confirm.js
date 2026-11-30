import { LANGS, updateContact } from './_lib/resend.js';
import { verify } from './_lib/token.js';
import { copy, page } from './_lib/emails.js';
import { limited } from './_lib/ratelimit.js';

// Double opt-in. GET shows a confirm button; POST records confirmed_at on the contact.
export default async function handler(req, res) {
  const src = req.method === 'POST' ? { ...req.query, ...(req.body || {}) } : req.query;
  const lang = LANGS.includes(req.query.l) ? req.query.l : 'en';
  const c = copy(lang).page;
  const e = typeof src.e === 'string' ? src.e.trim().toLowerCase() : '';
  const t = typeof src.t === 'string' ? src.t : '';
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');

  if (!verify('confirm', e, t)) return res.status(400).send(page(lang, c.confirmTitle, { message: c.invalid }));
  if (req.method === 'GET') return res.status(200).send(page(lang, c.confirmTitle, { form: { e, t, label: c.confirmBtn } }));
  if (req.method !== 'POST') { res.setHeader('Allow', 'GET, POST'); return res.status(405).end(); }
  if (limited(req, 'confirm', 20, 10 * 60 * 1000)) return res.status(429).send(page(lang, c.confirmTitle, { message: c.invalid }));

  const r = await updateContact(e, { properties: { confirmed_at: new Date().toISOString() } });
  if (!r.ok) {
    console.error('Confirm', r.status, r.text.slice(0, 300));
    return res.status(r.status === 404 ? 404 : 502).send(page(lang, c.confirmTitle, { message: c.invalid }));
  }
  return res.status(200).send(page(lang, c.confirmed));
}
