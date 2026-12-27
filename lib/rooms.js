// Shared class rooms. Uses Upstash Redis when its env variables exist (needed on serverless hosts);
// otherwise memory, which is only reliable on a single long-running server.
import { randomInt, randomBytes, createHash } from 'node:crypto';
const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const mem = globalThis.__rooms || (globalThis.__rooms = new Map());
export const shared = Boolean(url && token) || !process.env.VERCEL;
const TTL = 14 * 86400;
// Device ids are never stored or sent back as they are.
const hide = (code, id) => createHash('sha256').update(`${code}:${id}`).digest('hex').slice(0, 16);

async function redis(...cmd) {
  const r = await fetch(url, { method: 'POST', headers: { authorization: `Bearer ${token}` }, body: JSON.stringify(cmd), cache: 'no-store' });
  if (!r.ok) throw new Error('storage');
  return (await r.json()).result;
}
// A room is a Redis hash, so two students saving at once cannot overwrite each other.
async function write(code, field, value) {
  if (url && token) { await redis('HSET', `oops:${code}`, field, JSON.stringify(value)); await redis('EXPIRE', `oops:${code}`, TTL); }
  else { const h = mem.get(code) || {}; h[field] = value; mem.set(code, h); }
}
export async function read(code) {
  let h;
  if (url && token) {
    const flat = await redis('HGETALL', `oops:${code}`);
    h = {};
    for (let i = 0; i < (flat || []).length; i += 2) h[flat[i]] = JSON.parse(flat[i + 1]);
  } else h = mem.get(code);
  if (!h || !h.teacher) return null;
  return {
    teacher: h.teacher, removed: h.removed || [],
    entries: Object.entries(h).filter(([k]) => k.startsWith('s:')).map(([k, mistakes]) => ({ student: k.slice(2), mistakes })),
  };
}
export async function create() {
  const abc = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  let code;
  do code = Array.from({ length: 6 }, () => abc[randomInt(abc.length)]).join(''); while (await read(code));
  const teacher = randomBytes(18).toString('hex');
  await write(code, 'teacher', teacher);
  return { code, teacher };
}
export async function addStudent(code, room, id, mistakes) {
  const who = hide(code, id);
  const old = room.entries.find((e) => e.student === who);
  if (!old && room.entries.length >= 60) return false;
  const all = new Map([...(old?.mistakes || []), ...mistakes].map((m) => [m.quote.toLowerCase(), m]));
  await write(code, `s:${who}`, [...all.values()].slice(-30));
  return true;
}
export const setRemoved = (code, removed) => write(code, 'removed', removed);
