import { apiKey, fromAddress, listAllContacts, sendBatch } from '../_lib/resend.js';
import { secret } from '../_lib/token.js';
import { toEntry, cityCounts, cityKey } from '../_lib/contacts.js';
import { followUpEmail } from '../_lib/emails.js';
import { authorized, DAY, today } from '../_lib/cron.js';

// Daily follow-up so people on the waitlist stay engaged until their city launches.
//
// Who gets these: contacts that confirmed their email (double opt-in) and signed up with the
// "launch updates" consent text. Older signups only agreed to one launch email and are skipped.
//
// Schedule, in days after confirmation:
//   partners: day 2 requirements, day 7 earnings, day 14 city status, then status every 30 days
//   riders:   day 7 city status, then every 45 days
// Cities listed in LAUNCHED_CITIES ("NL|amsterdam,BE|antwerpen") get no more pre-launch emails.
//
// ?dry=1 returns what would be sent without sending anything.

const PLAN = {
  partner: { fixed: { 2: 'requirements', 7: 'earnings', 14: 'status' }, repeatFrom: 14, every: 30 },
  rider: { fixed: { 7: 'status' }, repeatFrom: 7, every: 45 },
};

export function stepFor(role, days) {
  const p = PLAN[role];
  if (!p || days < 1) return null;
  if (p.fixed[days]) return p.fixed[days];
  if (days > p.repeatFrom && (days - p.repeatFrom) % p.every === 0) return 'status';
  return null;
}

export default async function handler(req, res) {
  if (!authorized(req)) return res.status(401).json({ error: 'Unauthorized' });
  const from = fromAddress();
  if (!apiKey() || !secret() || !from) {
    return res.status(503).json({ error: 'Set RESEND_API_KEY, WAITLIST_SECRET and WAITLIST_FROM_EMAIL' });
  }
  const dry = req.query.dry === '1';
  const now = Date.now();
  const launched = new Set((process.env.LAUNCHED_CITIES || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean));

  try {
    const entries = (await listAllContacts()).map(toEntry).filter(Boolean);
    const counts = cityCounts(entries);
    const plan = [];
    for (const e of entries) {
      if (!e.confirmedAt || !e.updatesConsent) continue;
      if (launched.has(cityKey(e).toLowerCase())) continue;
      const days = Math.floor((now - e.confirmedAt) / DAY);
      const step = stepFor(e.role, days);
      if (step) plan.push({ e, step });
    }
    const summary = plan.reduce((a, { e, step }) => { const k = `${e.role}:${step}`; a[k] = (a[k] || 0) + 1; return a; }, {});
    if (dry) {
      return res.status(200).json({ dry: true, eligible: entries.filter(e => e.confirmedAt && e.updatesConsent).length, summary,
        sample: plan.slice(0, 20).map(({ e, step }) => ({ role: e.role, city: e.city, lang: e.lang, step })) });
    }
    const emails = plan.map(({ e, step }) => followUpEmail(step, e, from, counts.get(cityKey(e))));
    const results = emails.length ? await sendBatch(emails, `nurture-${today()}`) : [];
    const failed = results.filter(r => !r.ok);
    if (failed.length) console.error('Nurture batch errors', JSON.stringify(failed));
    return res.status(failed.length ? 502 : 200).json({ sent: emails.length, summary, batches: results });
  } catch (error) {
    console.error('Nurture', String(error));
    return res.status(502).json({ error: 'Nurture run failed' });
  }
}
