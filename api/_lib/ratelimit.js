// Simple per-instance rate limit. It stops bursts from one IP, but each server instance keeps its
// own counters, so for hard limits also add a Vercel Firewall rate-limit rule on /api/*.
const hits = new Map();

export function clientIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  return (typeof fwd === 'string' ? fwd.split(',')[0] : '').trim() || req.headers['x-real-ip'] || 'unknown';
}

export function limited(req, bucket, max, windowMs) {
  const now = Date.now();
  const key = bucket + '|' + clientIp(req);
  const list = (hits.get(key) || []).filter(t => now - t < windowMs);
  list.push(now);
  hits.set(key, list);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some(t => now - t < windowMs)) hits.delete(k);
  return list.length > max;
}
