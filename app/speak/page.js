'use client';
import { useRef, useState } from 'react';
import Link from 'next/link';
import { toWav } from '../../lib/wav';
import { load, save } from '../../lib/store';

export default function Speak() {
  const [name, setName] = useState('');
  const [state, setState] = useState('idle');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const rec = useRef(null);

  async function start() {
    setError(''); setResult(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const chunks = [];
      const r = new MediaRecorder(stream);
      r.ondataavailable = (e) => chunks.push(e.data);
      r.onstop = () => { stream.getTracks().forEach((t) => t.stop()); clearTimeout(r.limit); check(new Blob(chunks, { type: r.mimeType })); };
      r.start();
      r.limit = setTimeout(() => r.state === 'recording' && r.stop(), 120000);
      rec.current = r; setState('recording');
    } catch { setError('Allow the microphone to record.'); }
  }

  async function check(blob) {
    setState('checking');
    try {
      const res = await fetch('/api/analyze', { method: 'POST', body: await toWav(blob) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setResult(data);
      const s = load();
      const student = name.trim().slice(0, 30) || 'You';
      save({ ...s, entries: [...s.entries.filter((e) => e.student !== student), { student, mistakes: data.mistakes }] });
    } catch (e) { setError(e.message || 'Something went wrong. Try again.'); }
    setState('idle');
  }

  return (
    <div className="page">
      <h1>Speak for two minutes</h1>
      <div className="card">
        <p><b>Tell us:</b> What did you do yesterday? Who is in your family?</p>
        <p style={{ margin: '12px 0' }}><label>Your first name <input value={name} onChange={(e) => setName(e.target.value)} maxLength={30} /></label></p>
        {state === 'recording'
          ? <button className="coral" onClick={() => rec.current.stop()}>Stop and check</button>
          : <button disabled={state === 'checking'} onClick={start}>{state === 'checking' ? 'Listening to you…' : 'Start speaking'}</button>}
        <p style={{ marginTop: 12, fontSize: '.9rem' }}>Your recording is sent to Google Gemini to be checked. This demo does not store the audio.</p>
        {error && <p role="alert"><b>{error}</b></p>}
      </div>
      {result && <>
        <div className="card"><h2>What you said</h2><p>{result.transcript || 'Nothing was heard.'}</p></div>
        {result.mistakes.map((m, i) => (
          <div className="card" key={i}><span className="tag">{m.type}</span>
            <p className="wrong">{m.quote}</p><p><b>{m.fix}</b></p><p>{m.why}</p></div>
        ))}
        <Link className="btn teal" href="/class">Add to the class screen</Link>
      </>}
    </div>
  );
}
