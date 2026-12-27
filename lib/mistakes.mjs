// Pure helpers shared by the API route, pages and tests.
export const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();

// Keep only mistakes whose quote really is in the transcript.
export function cleanMistakes(transcript, list) {
  const t = ` ${norm(transcript)} `;
  return (Array.isArray(list) ? list : [])
    .filter((m) => m && m.quote && m.fix && norm(m.quote) && norm(m.quote) !== norm(m.fix) && t.includes(` ${norm(m.quote)} `))
    .map((m) => ({
      quote: String(m.quote).slice(0, 160),
      fix: String(m.fix).slice(0, 160),
      trap: String(m.trap || '').slice(0, 160),
      type: String(m.type || 'Grammar').slice(0, 40),
      why: String(m.why || '').slice(0, 200),
    }))
    .slice(0, 15);
}

// Group mistakes by type and rank by how many different students made them.
export function topShared(entries, n = 3) {
  const by = new Map();
  for (const e of entries) for (const m of e.mistakes) {
    const g = by.get(m.type) || { type: m.type, students: new Set(), examples: [] };
    g.students.add(e.student);
    if (!g.examples.some((x) => norm(x.quote) === norm(m.quote))) g.examples.push(m);
    by.set(m.type, g);
  }
  return [...by.values()]
    .sort((a, b) => b.students.size - a.students.size || b.examples.length - a.examples.length)
    .slice(0, n)
    .map((g) => ({ type: g.type, count: g.students.size, examples: g.examples }));
}

export function rounds(groups) {
  const out = [];
  for (let i = 0; out.length < 8; i++) {
    const row = groups.map((g) => g.examples[i]).filter(Boolean);
    if (!row.length) break;
    out.push(...row);
  }
  return out.slice(0, 8);
}

export function options(m, seed = 0) {
  const all = [m.fix, m.quote, m.trap].filter(Boolean).filter((v, i, a) => a.findIndex((x) => norm(x) === norm(v)) === i);
  const k = seed % all.length;
  return [...all.slice(k), ...all.slice(0, k)];
}

const cut = (v, n) => String(v || '').slice(0, n);
// Used for anything arriving from a browser before it is stored in a shared class.
export function sanitize(list) {
  return (Array.isArray(list) ? list : [])
    .filter((m) => m && norm(m.quote) && norm(m.fix) && norm(m.quote) !== norm(m.fix))
    .slice(0, 15)
    .map((m) => ({ quote: cut(m.quote, 160), fix: cut(m.fix, 160), trap: cut(m.trap, 160), type: cut(m.type, 40) || 'Grammar', why: cut(m.why, 200) }));
}
