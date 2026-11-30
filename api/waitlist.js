import { LANGS, apiKey, resend, ensureProperties, fromAddress, sendEmail } from './_lib/resend.js';
import { secret } from './_lib/token.js';
import { welcomeEmail } from './_lib/emails.js';
import { limited } from './_lib/ratelimit.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ error: 'Method not allowed' }); }
  const { email, country, city, role, consent, website, lang } = req.body || {};
  if (website) return res.status(200).json({ ok: true }); // honeypot
  if (typeof email !== 'string' || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      typeof country !== 'string' || !(/^[A-Z]{2}$/.test(country) || country === 'OTHER') ||
      typeof city !== 'string' || city.trim().length < 2 || city.length > 100 ||
      !['rider', 'partner'].includes(role) || consent !== true) {
    return res.status(400).json({ error: 'Invalid signup' });
  }
  if (limited(req, 'waitlist', 5, 10 * 60 * 1000)) return res.status(429).json({ error: 'Too many requests' });
  if (!apiKey()) return res.status(503).json({ error: 'Waitlist not configured' });

  const entry = {
    email: email.trim().toLowerCase(),
    role, country,
    city: city.trim(),
    lang: LANGS.includes(lang) ? lang : 'en',
  };
  const contact = {
    email: entry.email,
    unsubscribed: false,
    properties: {
      country, city: entry.city, role, lang: entry.lang,
      consent_at: new Date().toISOString(),
      // The consent text now covers launch updates, not only the single launch email.
      consent_scope: 'updates',
    },
  };

  try {
    let r = await resend('/contacts', { method: 'POST', body: contact });
    if (r.status === 409) return res.status(409).json({ error: 'Already registered' });
    if (!r.ok && r.status !== 401 && r.status !== 403) {
      // Most likely a contact property that does not exist yet: create them once and retry.
      await ensureProperties();
      r = await resend('/contacts', { method: 'POST', body: contact });
      if (r.status === 409) return res.status(409).json({ error: 'Already registered' });
    }
    if (!r.ok) {
      console.error('Resend contact create', r.status, r.text.slice(0, 500));
      return res.status(r.status === 401 || r.status === 403 ? 503 : 502).json({ error: 'Unable to save signup' });
    }
  } catch (error) {
    console.error('Waitlist connection', String(error));
    return res.status(502).json({ error: 'Unable to save signup' });
  }

  // Confirmation email. The signup is saved either way; a failed email is only logged.
  const from = fromAddress();
  if (from && secret()) {
    try {
      const m = await sendEmail(welcomeEmail({ ...entry, cityLabel: entry.city }, from), 'welcome-' + entry.email);
      if (!m.ok) console.error('Welcome email', m.status, m.text.slice(0, 300));
    } catch (error) { console.error('Welcome email', String(error)); }
  } else {
    console.warn('Welcome email skipped: set WAITLIST_SECRET and WAITLIST_FROM_EMAIL (or CONTACT_FROM_EMAIL)');
  }
  return res.status(201).json({ ok: true });
}
