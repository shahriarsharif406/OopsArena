'use client';
// Single-device demo storage. A shared class database is a later step.
import sample from './sample';
const KEY = 'oopsarena.v1';
const fresh = () => ({ entries: sample, removed: [] });
export function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) || fresh(); } catch { return fresh(); }
}
export function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} }
export function reset() { try { localStorage.removeItem(KEY); } catch {} return fresh(); }
export const visible = (s) => s.entries.map((e) => ({ ...e, mistakes: e.mistakes.filter((m) => !s.removed.includes(m.type)) }));
