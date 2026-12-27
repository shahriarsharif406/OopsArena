import { sanitize } from '../../../lib/mistakes.mjs';
import { create, read, addStudent, setRemoved, shared } from '../../../lib/rooms';
import { allow, ipOf } from '../../../lib/limit';

const bad = (error, status = 400) => Response.json({ error }, { status });
const CODE = /^[A-Z2-9]{6}$/;

export async function GET(req) {
  const code = new URL(req.url).searchParams.get('code');
  if (!code) return Response.json({ shared });
  if (!CODE.test(code)) return bad('That class code is not valid.');
  try {
    const room = await read(code);
    if (!room) return bad('This class has ended or does not exist.', 404);
    return Response.json({ entries: room.entries, removed: room.removed });
  } catch { return bad('Class storage is not reachable.', 502); }
}

export async function POST(req) {
  if (!shared) return bad('Live classes are not switched on for this site.', 503);
  let b;
  try { b = await req.json(); } catch { return bad('Bad request.'); }
  try {
    // A whole class can share one network address, so these limits are generous.
    if (b.action === 'create') return allow('create', ipOf(req), 20) ? Response.json(await create()) : bad('Too many new classes. Wait a few minutes.', 429);
    if (!allow('room', ipOf(req), 600)) return bad('Too many requests.', 429);
    if (!CODE.test(b.code || '')) return bad('That class code is not valid.');
    const room = await read(b.code);
    if (!room) return bad('This class has ended or does not exist.', 404);
    if (b.action === 'add') {
      if (!/^[a-z0-9]{8,32}$/.test(b.id || '')) return bad('Bad request.');
      if (!(await addStudent(b.code, room, b.id, sanitize(b.mistakes)))) return bad('This class is full.', 409);
      return Response.json({ ok: true });
    }
    if (b.action === 'removed') {
      if (b.teacher !== room.teacher) return bad('Only the teacher can do that.', 403);
      await setRemoved(b.code, (Array.isArray(b.removed) ? b.removed : []).slice(0, 500).map((x) => String(x).slice(0, 160)));
      return Response.json({ ok: true });
    }
    return bad('Bad request.');
  } catch { return bad('Class storage is not reachable.', 502); }
}
