'use client';
// Tiny synthesised sounds, so there are no audio files to license.
let ac;
export function play(kind) {
  try {
    ac = ac || new AudioContext();
    const notes = { buzz: [220], right: [523, 659, 784], wrong: [196, 147], win: [523, 659, 784, 1046, 784, 1046] }[kind];
    notes.forEach((f, i) => {
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * 0.11;
      o.type = kind === 'wrong' || kind === 'buzz' ? 'sawtooth' : 'triangle';
      o.frequency.value = f;
      g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 0.23);
    });
  } catch {}
}
