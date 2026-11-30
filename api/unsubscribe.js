import { LANGS, updateContact } from './_lib/resend.js';
import { verify } from './_lib/token.js';
import { copy, page } from './_lib/emails.js';

// GET shows a button; POST unsubscribes. Mail apps use POST directly for one-click
// unsubscribe (List-Unsubscribe-Post header, RFC 8058).
export default async function handler(req, res) {
  const src = req.method === 'POST' ? { ...req.query, ...(typeof req.body === 'object' && req.body ? req.body : {}) } : req.query;
  const lang = LANGS.includes(req.query.l) ? req.query.l : 'en';
  const c = copy(lang).page;
  const e = typeof src.e === 'string' ? src.e.trim().toLowerCase() : '';
  const t = typeof src.t === 'string' ? src.t : '';
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');

  if (!verify('unsubscribe', e, t)) return res.status(400).send(page(lang, c.unsubTitle, { message: c.invalid }));
  if (req.method === 'GET') return res.status(200).send(page(lang, c.unsubTitle, { form: { e, t, label: c.unsubBtn } }));
  if (req.method !== 'POST') { res.setHeader('Allow', 'GET, POST'); return res.status(405).end(); }

  const r = await updateContact(e, { unsubscribed: true });
  // 404: contact already gone, which is fine for the person unsubscribing.
  if (!r.ok && r.status !== 404) {
    console.error('Unsubscribe', r.status, r.text.slice(0, 300));
    return res.status(502).send(page(lang, c.unsubTitle, { message: c.invalid }));
  }
  return res.status(200).send(page(lang, c.unsubscribed));
}
