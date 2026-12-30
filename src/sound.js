// All sound is synthesised here; nothing is downloaded. Off until the visitor turns it on.
export function sound() {
  const ac = new AudioContext(), out = ac.createGain(), dl = ac.createDelay(1), fb = ac.createGain(), wet = ac.createGain();
  out.gain.value = 0.5; dl.delayTime.value = 0.21; fb.gain.value = 0.28; wet.gain.value = 0.22;
  out.connect(ac.destination); out.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(wet); wet.connect(ac.destination);
  const scale = [0, 2, 4, 7, 9], hz = (n) => 196 * 2 ** ((Math.floor(n / 5) * 12 + scale[((n % 5) + 5) % 5]) / 12);
  const ping = (f, v, d, type = 'sine') => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g).connect(out); o.start(t); o.stop(t + d + 0.05); };
  return {
    // letters ring like glass, the long line like a string
    pluck(n, v, glass) { const f = hz(n); if (glass) { ping(f * 2, 0.16 * v, 1.1); ping(f * 5.4, 0.05 * v, 0.5); ping(f * 8.9, 0.02 * v, 0.25); } else { ping(f, 0.2 * v, 0.7, 'triangle'); ping(f * 2.01, 0.05 * v, 0.4); } },
    clink() { [2093, 3520, 5274, 6645].forEach((f, i) => ping(f, 0.11 / (i + 1), 0.9 - i * 0.15)); },
    pop() { ping(520, 0.12, 0.09); },
    on(v) { v ? ac.resume() : ac.suspend(); },
  };
}
