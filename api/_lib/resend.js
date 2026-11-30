// Small wrapper around the Resend REST API (https://resend.com/docs/api-reference).
// Files in api/_lib are shared code, not endpoints (Vercel skips names starting with "_").

const BASE = 'https://api.resend.com';

export const LANGS = ['nl', 'en', 'de', 'fr', 'es', 'pt', 'it', 'tr'];
export const SITE = (process.env.SITE_URL || 'https://www.favr-eu.com').replace(/\/$/, '');

// Contact properties this site stores on every waitlist contact.
export const PROPERTIES = ['country', 'city', 'role', 'consent_at', 'consent_scope', 'lang', 'confirmed_at'];

export function apiKey() {
  return process.env.RESEND_API_KEY || null;
}

export async function resend(path, { method = 'GET', body, headers = {} } = {}) {
  const key = apiKey();
  if (!key) throw Object.assign(Error('RESEND_API_KEY not set'), { status: 503 });
  const r = await fetch(BASE + path, {
    method,
    headers: { Authorization: 'Bearer ' + key, ...(body ? { 'Content-Type': 'application/json' } : {}), ...headers },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await r.text();
  let json = null;
  try { json = text ? JSON.parse(text) : null; } catch {}
  return { ok: r.ok, status: r.status, json, text };
}

// Creates the custom contact properties if they do not exist yet. 409/422 = already exists.
export async function ensureProperties() {
  for (const key of PROPERTIES) {
    const r = await resend('/contact-properties', { method: 'POST', body: { key, type: 'string' } });
    if (!r.ok && r.status !== 409 && r.status !== 422) {
      throw Object.assign(Error(`contact property ${key}: ${r.status} ${r.text.slice(0, 300)}`), { status: r.status });
    }
  }
}

// All contacts, following the cursor until the end.
export async function listAllContacts() {
  const all = [];
  let cursor;
  for (let page = 0; page < 500; page++) {
    const q = new URLSearchParams({ limit: '100' });
    if (cursor) q.set('after', cursor);
    const r = await resend('/contacts?' + q);
    if (!r.ok || !Array.isArray(r.json?.data)) throw Error(`contacts list: ${r.status}`);
    all.push(...r.json.data);
    if (!r.json.has_more) return all;
    const next = r.json.data.at(-1)?.id;
    if (!next || next === cursor) throw Error('contacts pagination incomplete');
    cursor = next;
  }
  throw Error('contacts pagination limit reached');
}

export async function updateContact(idOrEmail, body) {
  return resend('/contacts/' + encodeURIComponent(idOrEmail), { method: 'PATCH', body });
}

export async function getContact(idOrEmail) {
  return resend('/contacts/' + encodeURIComponent(idOrEmail));
}

export function fromAddress() {
  return process.env.WAITLIST_FROM_EMAIL || process.env.CONTACT_FROM_EMAIL || null;
}

export async function sendEmail(email, idempotencyKey) {
  return resend('/emails', { method: 'POST', body: email, headers: idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {} });
}

// Sends up to 100 emails per request. The key makes a repeated cron run (same day) a no-op.
export async function sendBatch(emails, idempotencyPrefix) {
  const results = [];
  for (let i = 0; i < emails.length; i += 100) {
    const chunk = emails.slice(i, i + 100);
    const r = await resend('/emails/batch', {
      method: 'POST', body: chunk,
      headers: idempotencyPrefix ? { 'Idempotency-Key': `${idempotencyPrefix}-${i / 100}` } : {},
    });
    results.push({ count: chunk.length, ok: r.ok, status: r.status, error: r.ok ? undefined : r.text.slice(0, 300) });
    // Stay under Resend's default limit of 2 requests per second.
    await new Promise(res => setTimeout(res, 600));
  }
  return results;
}
