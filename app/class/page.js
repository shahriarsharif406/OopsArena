'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { load, save, reset, visible } from '../../lib/store';
import { topShared } from '../../lib/mistakes.mjs';

export default function ClassScreen() {
  const [s, setS] = useState(null);
  useEffect(() => setS(load()), []);
  if (!s) return null;
  const groups = topShared(visible(s));
  const samples = s.entries.filter((e) => e.sample).length;
  const update = (n) => { save(n); setS(n); };

  return (
    <div className="page">
      <h1>The class Oops list</h1>
      <p>{s.entries.length} students{samples ? `, ${samples} of them invented samples` : ''}. Names are not shown.</p>
      {groups.map((g, i) => (
        <div className="card" key={g.type}>
          <h2>{i + 1}. {g.type}</h2>
          <p><b>{g.count}</b> of {s.entries.length} students</p>
          <p className="wrong">{g.examples[0].quote}</p>
          <p><b>{g.examples[0].fix}</b></p>
          <button style={{ marginTop: 10 }} onClick={() => update({ ...s, removed: [...s.removed, g.type] })}>Leave out of the game</button>
        </div>
      ))}
      {!groups.length && <div className="card">Nothing left to practise. Reset the demo to start again.</div>}
      <div className="row">
        <Link className="btn coral" href="/play">Approve and play</Link>
        <button onClick={() => { setS(reset()); }}>Reset demo</button>
      </div>
    </div>
  );
}
