'use client';
// A teacher's class and a student's joined class are kept apart, so one never overwrites the other.
import sample from './sample';
import { norm } from './mistakes.mjs';
const DEMO = 'oopsarena.v3', TEACHER = 'oopsarena.teacher', JOIN = 'oopsarena.join';
const get = (k, s = localStorage) => { try { return JSON.parse(s.getItem(k)); } catch { return null; } };
const set = (k, v, s = localStorage) => { try { v == null ? s.removeItem(k) : s.setItem(k, JSON.stringify(v)); } catch {} };
export const demo = () => ({ entries: sample, removed: [] });

export const teacherRoom = () => get(TEACHER);
export const setTeacherRoom = (r) => set(TEACHER, r);
export const joined = () => get(JOIN)?.code || '';
export const join = (code) => set(JOIN, code ? { code } : null);
export function deviceId() {
  let id = get('oopsarena.id');
  if (!id) { id = Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => b.toString(16).padStart(2, '0')).join(''); set('oopsarena.id', id); }
  return id;
}
async function api(body, code) {
  const r = await fetch(code != null ? `/api/room?code=${code}` : '/api/room', body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : { cache: 'no-store' });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(data.error || 'Something went wrong. Try again.'), { status: r.status });
  return data;
}
export const sharedOn = () => api(null, '').then((d) => d.shared !== false).catch(() => false);
export const createRoom = async () => { const r = await api({ action: 'create' }); setTeacherRoom(r); return r; };

// The teacher's class if there is one, otherwise the demo class on this device.
export async function load() {
  const r = teacherRoom();
  if (!r) return get(DEMO) || demo();
  try { return await api(null, r.code); } catch (e) { if (e.status === 404) setTeacherRoom(null); throw e; }
}
export async function addMine(mistakes) {
  const code = joined(), id = deviceId();
  if (code) {
    try { await api({ action: 'add', code, id, mistakes }); return code; }
    catch (e) { if (e.status === 404) join(''); throw e; }
  }
  const s = get(DEMO) || demo();
  const old = s.entries.find((e) => e.student === id)?.mistakes || [];
  set(DEMO, { ...s, entries: [...s.entries.filter((e) => e.student !== id), { student: id, mistakes: [...old, ...mistakes] }] });
  return '';
}
export async function setRemoved(removed) {
  const r = teacherRoom();
  if (r) return api({ action: 'removed', code: r.code, teacher: r.teacher, removed });
  set(DEMO, { ...(get(DEMO) || demo()), removed });
}
export const resetDemo = () => set(DEMO, null);
// Exactly the sentences the teacher approved are the ones played.
export const approve = (qs) => set('oopsarena.approved', qs, sessionStorage);
export const approved = () => get('oopsarena.approved', sessionStorage);
export const visible = (s) => s.entries.map((e) => ({ ...e, mistakes: e.mistakes.filter((m) => !s.removed.includes(norm(m.quote))) }));
