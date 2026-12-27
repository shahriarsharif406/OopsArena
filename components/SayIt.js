'use client';
import { useState } from 'react';
import { useRecorder } from '../lib/useRecorder';
import { said } from '../lib/mistakes.mjs';
import { deviceId } from '../lib/store';

// The learner says the corrected sentence out loud and hears whether it landed.
export default function SayIt({ target, onPass, label = 'Say it right' }) {
  const [heard, setHeard] = useState('');
  const [ok, setOk] = useState(false);
  const [error, setError] = useState('');
  const { state, start, stop } = useRecorder(async (wav) => {
    const res = await fetch('/api/say', { method: 'POST', headers: { 'x-device': deviceId() }, body: wav });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Something went wrong. Try again.');
    const pass = said(data.transcript, target);
    setHeard(data.transcript || 'nothing'); setOk(pass);
    if (pass) onPass?.();
  }, setError, 15);
  if (ok) return <p className="pass" role="status">✓ You said it!</p>;
  return (
    <div className="row say">
      {state === 'recording'
        ? <button className="coral small live" onClick={stop}>Stop</button>
        : <button className="teal small" disabled={state !== 'idle'} onClick={() => { setError(''); start(); }}>{state === 'thinking' ? 'Checking…' : label}</button>}
      {heard && state === 'idle' && <span role="status">I heard “{heard}”. Try again.</span>}
      {error && <span role="alert">{error}</span>}
    </div>
  );
}
