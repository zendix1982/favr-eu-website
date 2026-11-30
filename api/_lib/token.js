import { createHmac, timingSafeEqual } from 'node:crypto';

// Signed links for confirm / unsubscribe, so nobody can confirm or unsubscribe someone else.
// Needs WAITLIST_SECRET (a long random string) in the Vercel environment.

export function secret() {
  const s = process.env.WAITLIST_SECRET;
  return s && s.length >= 16 ? s : null;
}

export function sign(purpose, email) {
  const s = secret();
  if (!s) throw Object.assign(Error('WAITLIST_SECRET not set'), { status: 503 });
  return createHmac('sha256', s).update(`${purpose}:${email.trim().toLowerCase()}`).digest('base64url').slice(0, 32);
}

export function verify(purpose, email, token) {
  if (typeof email !== 'string' || typeof token !== 'string' || !secret()) return false;
  const a = Buffer.from(sign(purpose, email));
  const b = Buffer.from(token);
  return a.length === b.length && timingSafeEqual(a, b);
}
