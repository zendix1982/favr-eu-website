import { LANGS } from './resend.js';

// Turns raw Resend contacts into the waitlist entries the site uses.
// Only contacts that gave consent, are subscribed and have a valid role/country/city count.

const COUNTRY_LANG = { NL: 'nl', BE: 'nl', DE: 'de', AT: 'de', CH: 'de', FR: 'fr', ES: 'es', PT: 'pt', IT: 'it', TR: 'tr', GB: 'en', UK: 'en' };

export function toEntry(c) {
  const p = c?.properties;
  if (!p || c.unsubscribed || !p.consent_at) return null;
  if (!['rider', 'partner'].includes(p.role)) return null;
  if (typeof p.country !== 'string' || !/^[A-Z]{2}$/.test(p.country)) return null;
  if (typeof p.city !== 'string' || !p.city.trim()) return null;
  const consentAt = Date.parse(p.consent_at);
  if (Number.isNaN(consentAt)) return null;
  const confirmedAt = p.confirmed_at ? Date.parse(p.confirmed_at) : NaN;
  return {
    id: c.id,
    email: c.email,
    role: p.role,
    country: p.country,
    city: p.city.trim().toLowerCase(),
    cityLabel: p.city.trim(),
    lang: LANGS.includes(p.lang) ? p.lang : COUNTRY_LANG[p.country] || 'en',
    consentAt,
    confirmedAt: Number.isNaN(confirmedAt) ? null : confirmedAt,
    // Signups before double opt-in only agreed to one email when FAVR launches in their city.
    updatesConsent: p.consent_scope === 'updates',
  };
}

export const cityKey = e => `${e.country}|${e.city}`;

// Per-city counts. `before` (ms timestamp) counts only signups up to that moment.
export function cityCounts(entries, before = Infinity) {
  const groups = new Map();
  for (const e of entries) {
    if (e.consentAt > before) continue;
    const k = cityKey(e);
    const g = groups.get(k) || { country: e.country, city: e.city, label: e.cityLabel, rider: 0, partner: 0, confirmed: 0 };
    g[e.role]++;
    if (e.confirmedAt && e.confirmedAt <= before) g.confirmed++;
    groups.set(k, g);
  }
  return groups;
}
