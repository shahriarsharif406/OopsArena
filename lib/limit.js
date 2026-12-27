// Best-effort limit per server instance, to protect the free quota.
const seen = new Map();
export function allow(bucket, id, max, windowMs = 600000) {
  const key = `${bucket}:${id}`, now = Date.now();
  const hits = (seen.get(key) || []).filter((t) => now - t < windowMs);
  if (hits.length >= max) return false;
  seen.set(key, [...hits, now]);
  if (seen.size > 5000) seen.clear();
  return true;
}
export const ipOf = (req) => (req.headers.get('x-forwarded-for') || 'local').split(',')[0].trim();
