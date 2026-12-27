'use client';
import { useCallback, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { approved, demo, visible } from '../../lib/store';
import { play } from '../../lib/sound';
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
  const [smash, setSmash] = useState(0);
  useEffect(() => {
    const forced = new URLSearchParams(location.search).has('demo');
    setQs((!forced && approved()) || rounds(topShared(visible(demo()))));
  }, []);

  const ring = useCallback((t) => { if (buzz === null && !done && !locked.includes(t)) { setBuzz(t); play('buzz'); } }, [buzz, done, locked]);
  useEffect(() => {
    const key = (e) => { const k = e.key.toLowerCase(); if (k === 'a') ring(0); if (k === 'l') ring(1); };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, [ring]);

  if (!qs) return <div className="page"><p>Building the game…</p></div>;
  if (!qs.length) return <div className="page"><div className="card">No mistakes to play with yet. <Link href="/class">Back to the class screen</Link></div></div>;
  const over = i >= qs.length;
  const q = qs[Math.min(i, qs.length - 1)];

  function answer(a) {
    if (norm(a) === norm(q.fix)) {
      setScores((s) => s.map((v, t) => (t === buzz ? v + 1 : v)));
      setDone(true); setSmash((n) => n + 1); play('right');
    } else {
      play('wrong');
      const out = [...locked, buzz];
      setLocked(out); setBuzz(null);
      if (out.length === 2) setDone(true);
    }
  }
  const next = () => { if (i + 1 === qs.length) play('win'); setI(i + 1); setBuzz(null); setLocked([]); setDone(false); };

  return (
    <div className="stage">
      <div className="bar" aria-live="polite">
        {over
          ? <div><h1>{scores[0] === scores[1] ? 'A draw!' : `${TEAMS[scores[0] > scores[1] ? 0 : 1]} team wins!`}</h1>
              <p>Say these together once:</p>
              <ul className="recap">{qs.map((m, n) => <li key={n}>{m.fix}</li>)}</ul></div>
          : <div><span className="tag">{i + 1} / {qs.length} · {q.type}</span><h1 className={done ? '' : 'wrong'}>{done ? q.fix : q.quote}</h1>
              {done && <p>{q.why}</p>}</div>}
      </div>
      <Arena scores={scores} smash={smash} winner={over && scores[0] !== scores[1] ? (scores[0] > scores[1] ? 0 : 1) : -1} />
      <div className="bar">
        {over ? <button onClick={() => { setI(0); setScores([0, 0]); setBuzz(null); setLocked([]); setDone(false); }}>Play again</button>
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
