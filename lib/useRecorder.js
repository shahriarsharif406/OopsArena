'use client';
import { useEffect, useRef, useState } from 'react';
import { toWav } from './wav';

// Tap to start, tap to stop. Leaving the page throws the recording away.
export function useRecorder(onWav, onError, seconds = 55) {
  const [state, setState] = useState('idle');
  const rec = useRef(null), busy = useRef(false), gone = useRef(false), done = useRef(onWav);
  done.current = onWav;
  useEffect(() => {
    gone.current = false;
    return () => {
      gone.current = true;
      const r = rec.current;
      if (r) { clearTimeout(r.limit); r.onstop = null; r.stream.getTracks().forEach((t) => t.stop()); }
    };
  }, []);
  async function start() {
    if (busy.current) return;
    busy.current = true; setState('starting');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (gone.current) return stream.getTracks().forEach((t) => t.stop());
      const chunks = [];
      const r = new MediaRecorder(stream);
      r.ondataavailable = (e) => chunks.push(e.data);
      r.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop()); clearTimeout(r.limit); setState('thinking');
        try { await done.current(await toWav(new Blob(chunks, { type: r.mimeType }))); } catch (e) { onError(e.message); }
        busy.current = false; setState('idle');
      };
      r.start();
      r.limit = setTimeout(() => r.state === 'recording' && r.stop(), seconds * 1000);
      rec.current = r; setState('recording');
    } catch { busy.current = false; setState('idle'); onError('Allow the microphone first.'); }
  }
  const stop = () => rec.current?.state === 'recording' && rec.current.stop();
  return { state, start, stop };
}
