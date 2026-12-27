'use client';
import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import QRCode from 'qrcode';
import { load, visible, setRemoved, createRoom, teacherRoom, setTeacherRoom, resetDemo, sharedOn, approve } from '../../lib/store';
import { topShared, rounds, norm } from '../../lib/mistakes.mjs';

export default function ClassScreen() {
  const router = useRouter();
  const [s, setS] = useState(null);
  const [r, setR] = useState(null);
  const [on, setOn] = useState(true);
  const [qr, setQr] = useState('');
  const [link, setLink] = useState('');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  const refresh = useCallback(() => load().then((d) => { setS(d); setError(''); }).catch((e) => { setError(e.message); setR(teacherRoom()); }), []);

  useEffect(() => {
    // A private teacher link carries the key after '#', which is never sent to the server.
    const m = location.hash.match(/^#teacher=([A-Z2-9]{6})\.([a-f0-9]{36})$/);
    if (m) { setTeacherRoom({ code: m[1], teacher: m[2] }); history.replaceState(null, '', '/class'); }
    setR(teacherRoom()); refresh(); sharedOn().then(setOn);
    const t = setInterval(() => teacherRoom() && refresh(), 4000);
    return () => clearInterval(t);
  }, [refresh]);
  useEffect(() => {
    if (!r) { setQr(''); return; }
    const url = `${location.origin}/speak?room=${r.code}`;
    setLink(url);
    QRCode.toDataURL(url, { margin: 1, width: 440, color: { dark: '#2a1a3e', light: '#ffffff' } }).then(setQr);
  }, [r]);

  const start = async () => { try { setR(await createRoom()); refresh(); } catch (e) { setError(e.message); } };
  const leave = () => {
    if (!confirm('Leave this class? Without your teacher link you cannot open it again.')) return;
    setTeacherRoom(null); setR(null); refresh();
  };
  const copy = () => navigator.clipboard.writeText(`${location.origin}/class#teacher=${r.code}.${r.teacher}`).then(() => setCopied(true)).catch(() => setError('Could not copy the link.'));
  const change = (removed) => setRemoved(removed).then(refresh).catch((e) => setError(e.message));

  const groups = s ? topShared(visible(s)) : [];
  const qs = rounds(groups);
  const samples = s?.entries.filter((e) => e.sample).length || 0;
  const n = s?.entries.length || 0;

  return (
    <div className="page">
      <h1>The class Oops list</h1>
      {error && <p role="alert" className="card"><b>{error}</b></p>}
      {r
        ? <div className="card join">
            {qr && <img src={qr} width="180" height="180" alt={`QR code to join class ${r.code}`} />}
            <div><p>Students scan, or type this code on the Speak page</p><p className="code">{r.code}</p><p className="fine">{link}</p>
              <button className="ghost small" onClick={copy}>{copied ? 'Teacher link copied. Keep it private.' : 'Copy my private teacher link'}</button></div>
          </div>
        : on ? <div className="row"><button className="teal" onClick={start}>Start a live class</button><span>or try the demo class below</span></div>
        : <p className="card">This site is running the demo class only. Live classes are not switched on.</p>}
      {s && <p><b>{n}</b> {n === 1 ? 'student has' : 'students have'} shared{samples ? ` (${samples} invented samples)` : ''}. Names are not attached.</p>}
      {groups.map((g, i) => (
        <div className="card" key={g.type}>
          <h2>{i + 1}. {g.type}</h2>
          <div className="meter"><i style={{ width: `${(g.count / n) * 100}%` }} /></div>
          <p><b>{g.count}</b> of {n} students</p>
        </div>
      ))}
      {qs.length > 0 && <div className="card">
        <h2>Check every sentence before it is shown</h2>
        <ul className="review">{qs.map((m) => <li key={m.quote}><span><span className="wrong">{m.quote}</span> → <b>{m.fix}</b></span>
          <button className="ghost small" onClick={() => change([...s.removed, norm(m.quote)])}>Leave out</button></li>)}</ul>
      </div>}
      {s && !qs.length && <div className="card">{n ? 'Nothing left to practise.' : 'Waiting for the first student…'}</div>}
      <div className="row">
        {qs.length > 0 && <button className="coral" onClick={() => { approve(qs); router.push('/play'); }}>Approve these {qs.length} and play</button>}
        {s?.removed.length > 0 && <button className="ghost" onClick={() => change([])}>Bring back left out</button>}
        {r ? <button className="ghost" onClick={leave}>Leave this class</button> : <button className="ghost" onClick={() => { resetDemo(); refresh(); }}>Reset demo</button>}
      </div>
    </div>
  );
}
