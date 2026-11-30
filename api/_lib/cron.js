// Vercel Cron calls these endpoints with "Authorization: Bearer <CRON_SECRET>".
// Set CRON_SECRET in the Vercel project; without it the endpoints refuse to run.
export function authorized(req) {
  const s = process.env.CRON_SECRET;
  return Boolean(s) && req.headers.authorization === `Bearer ${s}`;
}

export const DAY = 24 * 60 * 60 * 1000;
export const today = () => new Date().toISOString().slice(0, 10);
export const num = (v, d) => (Number.isFinite(Number(v)) && Number(v) > 0 ? Number(v) : d);
