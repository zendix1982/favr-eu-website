import { apiKey, fromAddress, listAllContacts, sendEmail } from '../_lib/resend.js';
import { toEntry, cityCounts } from '../_lib/contacts.js';
import { cityName } from '../_lib/emails.js';
import { authorized, DAY, today, num } from '../_lib/cron.js';

// Daily check per city. Emails the team when a city crosses a threshold in the last 24 hours,
// and every Monday sends an overview of the top cities.
//
// Thresholds (Vercel env, optional):
//   LAUNCH_MIN_PARTNERS  drivers/providers needed for "ready"   (default 25)
//   LAUNCH_MIN_RIDERS    customers needed for "ready"           (default 250)
//   LAUNCH_WATCH_RATIO   share of both targets for "watch"      (default 0.5)
// Recipient: LAUNCH_ALERT_EMAIL, otherwise CONTACT_TO_EMAIL.
// ?dry=1 returns the report without sending. ?digest=1 forces the weekly overview.

const LEVELS = ['none', 'watch', 'ready'];

export function level(g, t) {
  if (g.partner >= t.partners && g.rider >= t.riders) return 2;
  if (g.partner >= t.partners * t.ratio && g.rider >= t.riders * t.ratio) return 1;
  return 0;
}

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pct = (v, target) => Math.min(100, Math.round((v / target) * 100));

export function report(entries, now, t) {
  const cur = cityCounts(entries);
  const prev = cityCounts(entries, now - DAY);
  const week = cityCounts(entries, now - 7 * DAY);
  const rows = [...cur.entries()].map(([k, g]) => {
    const p = prev.get(k) || { partner: 0, rider: 0 };
    const w = week.get(k) || { partner: 0, rider: 0 };
    return {
      key: k, country: g.country, city: cityName(g.label || g.city), partner: g.partner, rider: g.rider, confirmed: g.confirmed,
      level: level(g, t), before: level(p, t),
      growth7d: g.partner + g.rider - w.partner - w.rider,
      progress: Math.min(pct(g.partner, t.partners), pct(g.rider, t.riders)),
    };
  }).sort((a, b) => b.progress - a.progress || (b.partner + b.rider) - (a.partner + a.rider));
  return { rows, crossed: rows.filter(r => r.level > r.before) };
}

function table(rows, t) {
  const th = s => `<th style="text-align:left;padding:6px 10px;border-bottom:2px solid #54258c">${s}</th>`;
  const td = s => `<td style="padding:6px 10px;border-bottom:1px solid #eee">${s}</td>`;
  return `<table style="border-collapse:collapse;font-family:Arial,sans-serif;font-size:14px"><tr>${
    ['City', 'Drivers', 'Customers', 'Confirmed', '+7 days', 'Progress', 'Status'].map(th).join('')}</tr>${
    rows.map(r => `<tr>${[`${esc(r.city)} (${r.country})`, `${r.partner} / ${t.partners}`, `${r.rider} / ${t.riders}`,
      r.confirmed, r.growth7d >= 0 ? '+' + r.growth7d : r.growth7d, r.progress + '%', LEVELS[r.level]].map(td).join('')}</tr>`).join('')}</table>`;
}

export default async function handler(req, res) {
  if (!authorized(req)) return res.status(401).json({ error: 'Unauthorized' });
  const t = {
    partners: num(process.env.LAUNCH_MIN_PARTNERS, 25),
    riders: num(process.env.LAUNCH_MIN_RIDERS, 250),
    ratio: Math.min(num(process.env.LAUNCH_WATCH_RATIO, 0.5), 1),
  };
  const to = process.env.LAUNCH_ALERT_EMAIL || process.env.CONTACT_TO_EMAIL;
  const from = fromAddress();
  if (!apiKey() || !to || !from) return res.status(503).json({ error: 'Set RESEND_API_KEY, LAUNCH_ALERT_EMAIL (or CONTACT_TO_EMAIL) and WAITLIST_FROM_EMAIL' });

  try {
    const now = Date.now();
    const entries = (await listAllContacts()).map(toEntry).filter(Boolean);
    const { rows, crossed } = report(entries, now, t);
    const digest = req.query.digest === '1' || new Date(now).getUTCDay() === 1;
    const result = { thresholds: t, cities: rows.length, crossed: crossed.map(r => ({ city: r.city, country: r.country, level: LEVELS[r.level] })), digest };
    if (req.query.dry === '1') return res.status(200).json({ dry: true, ...result, top: rows.slice(0, 15) });
    if (!crossed.length && !digest) return res.status(200).json({ ...result, sent: false });

    const parts = [];
    if (crossed.length) {
      parts.push('<h2 style="font-family:Arial,sans-serif;color:#54258c">Launch signal</h2><ul style="font-family:Arial,sans-serif;font-size:15px">' +
        crossed.map(r => `<li><b>${esc(r.city)} (${r.country})</b> is now <b>${LEVELS[r.level]}</b>: ${r.partner} drivers, ${r.rider} customers.</li>`).join('') + '</ul>');
    }
    if (digest) parts.push(`<h2 style="font-family:Arial,sans-serif;color:#54258c">Waitlist by city</h2>${table(rows.slice(0, 15), t)}`);
    parts.push(`<p style="font-family:Arial,sans-serif;font-size:12px;color:#777">"ready" = at least ${t.partners} drivers and ${t.riders} customers. "watch" = ${Math.round(t.ratio * 100)}% of both. Counts include everyone who gave consent and is still subscribed; "Confirmed" = confirmed by email.</p>`);
    const subject = crossed.length
      ? `FAVR launch signal: ${crossed.map(r => `${r.city} ${LEVELS[r.level]}`).join(', ')}`
      : `FAVR waitlist weekly overview (${today()})`;
    const r = await sendEmail({ from, to: [to], subject, html: parts.join('') }, `launch-signal-${today()}`);
    if (!r.ok) { console.error('Launch signal email', r.status, r.text.slice(0, 300)); return res.status(502).json({ ...result, sent: false }); }
    return res.status(200).json({ ...result, sent: true });
  } catch (error) {
    console.error('Launch signal', String(error));
    return res.status(502).json({ error: 'Launch signal run failed' });
  }
}
