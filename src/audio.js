// A small club heard from wherever the story is: through a wall, in the room, under the drink, gone by dawn.
import { smooth, track } from './timeline.js';

const cutoff = track([[0, 160], [1, 200], [2, 260], [2.9, 1200], [3.3, 7000], [4.2, 7000], [4.85, 260], [5.7, 240], [6.1, 900], [7, 420], [7.8, 120], [8.2, 60]]);
const level = track([[0, 0.5], [3, 0.9], [4.2, 0.9], [5, 0.75], [7, 0.45], [7.9, 0], [9, 0]]);
const dawn = track([[0, 0.25], [2, 0], [4.7, 0], [5.2, 0.5], [6, 0.3], [7.6, 0.4], [8.3, 1], [9, 1]]);

export function start() {
  const c = new AudioContext(), out = c.createGain(), club = c.createGain(), lp = c.createBiquadFilter(), pad = c.createGain();
  out.gain.value = 0; pad.gain.value = 0; lp.type = 'lowpass'; lp.Q.value = 0.8;
  const comp = c.createDynamicsCompressor();
  club.connect(lp).connect(out); pad.connect(out); out.connect(comp).connect(c.destination);

  const noise = c.createBuffer(1, c.sampleRate * 0.2, c.sampleRate);
  const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;

  const voice = (type, f, at, len, g, dest = club) => {
    const o = c.createOscillator(), a = c.createGain(); o.type = type; o.frequency.value = f;
    a.gain.setValueAtTime(0, at); a.gain.linearRampToValueAtTime(g, at + 0.012); a.gain.exponentialRampToValueAtTime(0.001, at + len);
    o.connect(a).connect(dest); o.start(at); o.stop(at + len + 0.02); return o;
  };
  const hat = (at, g) => { const s = c.createBufferSource(), h = c.createBiquadFilter(), a = c.createGain(); s.buffer = noise; h.type = 'highpass'; h.frequency.value = 7500; a.gain.setValueAtTime(g, at); a.gain.exponentialRampToValueAtTime(0.001, at + 0.06); s.connect(h).connect(a).connect(club); s.start(at); s.stop(at + 0.1); };
  // A minor 9 pad that never leaves
  for (const [f, g] of [[110, 0.09], [164.8, 0.07], [220, 0.05], [246.9, 0.04], [329.6, 0.035]]) for (const det of [-5, 5]) { const o = c.createOscillator(), a = c.createGain(); o.type = 'triangle'; o.frequency.value = f; o.detune.value = det; a.gain.value = g; o.connect(a).connect(pad); o.start(); }

  const S16 = 60 / 118 / 4, bass = [55, 0, 0, 55, 0, 0, 65.4, 0, 0, 55, 0, 0, 49, 0, 49, 0], chord = [220, 261.6, 329.6];
  let n = 0, next = 0, timer = 0;
  const beat = { at: 0 };
  function schedule() {
    while (next < c.currentTime + 0.18) {
      const s = n % 16;
      if (s % 4 === 0) { const o = voice('sine', 130, next, 0.32, 0.95); o.frequency.setValueAtTime(130, next); o.frequency.exponentialRampToValueAtTime(43, next + 0.11); beat.at = next; }
      if (s % 4 === 2) hat(next, 0.16); else if (s % 2) hat(next, 0.05);
      if (bass[s]) voice('sawtooth', bass[s], next, 0.2, 0.22);
      if (s === 3 || s === 11) chord.forEach((f) => voice('square', f * (n % 64 >= 32 ? 0.8909 : 1), next, 0.16, 0.045));
      n++; next += S16;
    }
  }
  return {
    toggle(on) {
      c.resume(); clearInterval(timer);
      out.gain.cancelScheduledValues(c.currentTime); out.gain.setTargetAtTime(on ? 0.5 : 0, c.currentTime, 0.25);
      if (on) { next = c.currentTime + 0.05; timer = setInterval(schedule, 50); }
    },
    update(S) {
      const now = c.currentTime;
      lp.frequency.setTargetAtTime(cutoff(S.t), now, 0.08);
      club.gain.setTargetAtTime(level(S.t), now, 0.1); pad.gain.setTargetAtTime(dawn(S.t), now, 0.3);
      S.beat = Math.exp(-Math.max(0, now - beat.at) * 7) * smooth(0, 0.4, out.gain.value);
    },
  };
}
