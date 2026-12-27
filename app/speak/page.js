'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRecorder } from '../../lib/useRecorder';
import SayIt from '../../components/SayIt';
import { TOPICS, LANGS } from '../../lib/topics';
import { addMine, join, joined, deviceId } from '../../lib/store';

const hello = (n) => `Hi, I am Pip! ${TOPICS[n][1]}`;
const TURNS = 4;
const KEEP = 'oopsarena.talk';
const say = (text) => { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = 0.92; speechSynthesis.speak(u); } catch {} };

export default function Talk() {
  const [chat, setChat] = useState([{ pip: true, text: hello(0) }]);
  const [topic, setTopic] = useState(0);
  const [lang, setLang] = useState('English');
  const [sample, setSample] = useState(false);
  const [sampling, setSampling] = useState(false);
  const [mistakes, setMistakes] = useState([]);
  const [finished, setFinished] = useState(false);
  const [shared, setShared] = useState('');
  const [code, setCode] = useState('');
  const [typed, setTyped] = useState('');
  const [error, setError] = useState('');
  const end = useRef(null);
  const ready = useRef(false);

  useEffect(() => {
    const c = new URLSearchParams(location.search).get('room')?.toUpperCase();
    if (c && /^[A-Z2-9]{6}$/.test(c)) join(c);
    setCode(joined());
    try {
      const saved = JSON.parse(sessionStorage.getItem(KEEP));
      if (saved) { setChat(saved.chat); setMistakes(saved.mistakes); setFinished(saved.finished); setTopic(saved.topic || 0); setSample(!!saved.sample); }
    } catch {}
    ready.current = true;
    try { setLang(localStorage.getItem('oopsarena.lang') || 'English'); } catch {}
    return () => { try { speechSynthesis.cancel(); } catch {} };
  }, []);
  useEffect(() => { if (ready.current && chat.length > 1) try { sessionStorage.setItem(KEEP, JSON.stringify({ chat, mistakes, finished, topic, sample })); } catch {} }, [chat, mistakes, finished, topic, sample]);
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, [chat, finished]);

  const turns = chat.filter((m) => !m.pip).length;

  const { state, start: record, stop } = useRecorder((wav) => send(wav), setError);
  const start = () => {
    setError('');
    // iOS only allows speech that was first started by a tap.
    try { speechSynthesis.cancel(); speechSynthesis.speak(new SpeechSynthesisUtterance(' ')); } catch {}
    record();
  };

  async function send(wav, isSample) {
    const question = [...chat].reverse().find((m) => m.pip).text;
    const res = await fetch('/api/talk', { method: 'POST', headers: { 'x-question': encodeURIComponent(question), 'x-lang': encodeURIComponent(lang), 'x-device': deviceId() }, body: wav });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Something went wrong. Try again.');
    if (!data.transcript) throw new Error('Pip could not hear you. Move closer and try again.');
    const last = isSample || turns + 1 >= TURNS;
    const reply = last ? 'Great talking with you! Let us look at your Oops cards.' : data.reply;
    setChat((c) => [...c, { text: data.transcript }, { pip: true, text: reply }]);
    setMistakes((m) => [...m, ...data.mistakes]);
    say(reply);
    if (isSample) setSample(true);
    if (last) setFinished(true);
  }

  // For anyone without a microphone: a recorded practice sentence goes through the same checker.
  async function trySample() {
    setError(''); setSampling(true);
    try { await send(await (await fetch('/sample-answer.wav')).blob(), true); } catch (e) { setError(e.message); }
    setSampling(false);
  }

  async function share() {
    setError('');
    try {
      const c = await addMine(mistakes);
      setShared(c ? `Added to class ${c} without your name.` : 'Added to the demo class on this device only.');
    } catch (e) { setError(e.message); setCode(joined()); }
  }
  const again = () => {
    try { sessionStorage.removeItem(KEEP); } catch {}
    setChat([{ pip: true, text: hello(topic) }]); setMistakes([]); setFinished(false); setShared(''); setError(''); setSample(false);
  };
  const enter = (e) => {
    e.preventDefault();
    const c = typed.trim().toUpperCase();
    if (!/^[A-Z2-9]{6}$/.test(c)) return setError('A class code has 6 letters and numbers.');
    join(c); setCode(c); setError('');
  };

  return (
    <div className="page">
      <h1>Talk with Pip</h1>
      {code
        ? <p className="row"><span className="tag">Class {code}</span><button className="ghost small" onClick={() => { join(''); setCode(''); }}>Leave</button></p>
        : <form className="row" onSubmit={enter}><label>Class code <input value={typed} onChange={(e) => setTyped(e.target.value)} maxLength={6} size={8} autoCapitalize="characters" /></label><button className="ghost small">Join</button></form>}
      {!finished && turns === 0 && <>
        <div className="row" role="group" aria-label="Topic">{TOPICS.map(([name], n) => <button key={name} className={n === topic ? 'chip on' : 'chip'} aria-pressed={n === topic} onClick={() => { setTopic(n); setChat([{ pip: true, text: hello(n) }]); }}>{name}</button>)}</div>
        <label className="row">Explain my mistakes in <select value={lang} onChange={(e) => { setLang(e.target.value); try { localStorage.setItem('oopsarena.lang', e.target.value); } catch {} }}>{LANGS.map((l) => <option key={l}>{l}</option>)}</select></label>
      </>}
      <div className="chat" aria-live="polite">
        {chat.map((m, i) => <p key={i} className={m.pip ? 'bubble pip' : 'bubble me'}>{m.text}</p>)}
        <div ref={end} />
      </div>
      {!finished && <div className="row">
        {state === 'recording'
          ? <button className="mic coral live" onClick={stop}>Stop, I am done</button>
          : <button className="mic" disabled={state !== 'idle' || sampling} onClick={start}>{state === 'thinking' || sampling ? 'Pip is listening…' : state === 'starting' ? 'Opening the mic…' : 'Tap and speak'}</button>}
        <button className="ghost" onClick={() => say([...chat].reverse().find((m) => m.pip).text)}>Hear Pip</button>
        <span>{turns} of {TURNS}</span>
        {turns === 0 && state === 'idle' && !sampling && <button className="ghost" onClick={trySample}>No mic? Try a sample voice</button>}
        {turns > 0 && state === 'idle' && <button className="ghost" onClick={() => setFinished(true)}>Finish now</button>}
      </div>}
      {error && <p role="alert" className="card"><b>{error}</b></p>}
      {finished && <>
        <h2>Your Oops cards</h2>
        {!mistakes.length && <div className="card">No clear mistakes this time. Well done!</div>}
        {mistakes.map((m, i) => (
          <div className="card flip" style={{ animationDelay: `${i * 0.1}s` }} key={i}><span className="tag">{m.type}</span>
            <p className="wrong">{m.quote}</p><p><b>{m.fix}</b></p><p>{m.why}</p><SayIt target={m.fix} /></div>
        ))}
        {sample && <p className="fine">These cards come from the recorded sample voice, so they stay out of class games.</p>}
        {!sample && mistakes.length > 0 && (shared
          ? <p><b>{shared}</b> {!code && <Link href="/class">See the class screen</Link>}</p>
          : <><p className="fine">Your teacher and classmates may see these sentences in the game.</p>
              <button className="teal" onClick={share}>{code ? 'Add to my class game (no name)' : 'Try it in the demo class'}</button></>)}
        <button className="ghost" onClick={again}>Talk again</button>
      </>}
      <p className="fine">Your voice is sent to Google Gemini to be checked. On its free tier Google may use this to improve its products, so do not say private things. OopsArena does not save the recording. Sentences you add are stored for 14 days and anyone with the class code can read them. For learners aged 18 and over.</p>
    </div>
  );
}
