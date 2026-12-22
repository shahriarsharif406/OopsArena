'use client';
import { useCallback, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { load, visible } from '../../lib/store';
import { topShared, rounds, options, norm } from '../../lib/mistakes.mjs';
const Arena = dynamic(() => import('../../components/Arena'), { ssr: false });
const TEAMS = ['Coral', 'Teal'];

export default function Play() {
  const [qs, setQs] = useState(null);
  const [i, setI] = useState(0);
  const [scores, setScores] = useState([0, 0]);
  const [buzz, setBuzz] = useState(null);
  const [locked, setLocked] = useState([]);
  const [done, setDone] = useState(false);
  useEffect(() => setQs(rounds(topShared(visible(load())))), []);

  const ring = useCallback((t) => { if (buzz === null && !done && !locked.includes(t)) setBuzz(t); }, [buzz, done, locked]);
  useEffect(() => {
    const key = (e) => { const k = e.key.toLowerCase(); if (k === 'a') ring(0); if (k === 'l') ring(1); };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, [ring]);

  if (!qs) return null;
  if (!qs.length) return <div className="page"><div className="card">No mistakes to play with. Reset the demo on the class screen.</div></div>;
  const over = i >= qs.length;
  const q = qs[Math.min(i, qs.length - 1)];

  function answer(a) {
    if (norm(a) === norm(q.fix)) {
      setScores((s) => s.map((v, t) => (t === buzz ? v + 1 : v)));
      setDone(true);
    } else {
      const out = [...locked, buzz];
      setLocked(out); setBuzz(null);
      if (out.length === 2) setDone(true);
    }
  }
  const next = () => { setI(i + 1); setBuzz(null); setLocked([]); setDone(false); };

  return (
    <div className="stage">
      <div className="bar" aria-live="polite">
        {over
          ? <h1>{scores[0] === scores[1] ? 'A draw!' : `${TEAMS[scores[0] > scores[1] ? 0 : 1]} team wins!`}</h1>
          : <div><span className="tag">{i + 1} / {qs.length} · {q.type}</span><h1 className={done ? '' : 'wrong'}>{done ? q.fix : q.quote}</h1>
              {done && <p>{q.why}</p>}</div>}
      </div>
      <Arena scores={scores} />
      <div className="bar">
        {over ? <button onClick={() => { next(); setI(0); setScores([0, 0]); }}>Play again</button>
          : done ? <button onClick={next}>{i + 1 === qs.length ? 'See the winner' : 'Next Oops'}</button>
          : buzz === null ? <>
              <button className="coral" disabled={locked.includes(0)} onClick={() => ring(0)}>Coral buzz (A) · {scores[0]}</button>
              <button className="teal" disabled={locked.includes(1)} onClick={() => ring(1)}>Teal buzz (L) · {scores[1]}</button>
            </>
          : <><b>{TEAMS[buzz]}, fix it:</b>{options(q, i + 1).map((o) => <button key={o} onClick={() => answer(o)}>{o}</button>)}</>}
      </div>
    </div>
  );
}
