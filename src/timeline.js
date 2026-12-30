export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };

const NIGHT = ['#FFD6EC', '#001F3F'], DAY = ['#001F3F', '#ffffff'];
// len: how many screens of scrolling. min: minutes since midnight, day one. rest: where a link lands.
// sky: top, middle, bottom.
export const CH = [
  { id: 'hero', len: 1.0, min: 1300, rest: 0, ink: '#00398a', btn: DAY, sky: ['#B8C5D6', '#dccbe0', '#FFD6EC'] },
  { id: 'pen', len: 1.15, min: 1335, rest: 0.4, ink: '#FFD6EC', btn: NIGHT, sky: ['#003c93', '#004AAD', '#1361c9'] },
  { id: 'open', len: 1.35, min: 1360, rest: 0.6, ink: '#FFD6EC', btn: NIGHT, sky: ['#00235e', '#003584', '#004AAD'] },
  { id: 'glasses', len: 1.6, min: 1435, rest: 0.25, ink: '#001F3F', btn: DAY, sky: ['#FF1493', '#ff2e9f', '#ff6dba'] },
  { id: 'dip', len: 1.25, min: 1487, rest: 0.5, ink: '#001F3F', btn: DAY, sky: ['#FF1493', '#ff2e9f', '#ff6dba'] },
  { id: 'channels', len: 1.75, min: 1488, rest: 0.75, ink: '#ffffff', btn: NIGHT, sky: ['#000c20', '#001733', '#002a5e'] },
  { id: 'signal', len: 1.3, min: 1489, rest: 0.4, ink: '#FFD6EC', btn: NIGHT, sky: ['#001a3a', '#1d1450', '#5a0f5c'] },
  { id: 'app', len: 1.2, min: 1530, rest: 0.4, ink: '#FFD6EC', btn: NIGHT, sky: ['#001F3F', '#003272', '#004AAD'] },
  { id: 'dawn', len: 0.9, min: 1812, rest: 0.98, ink: '#00398a', btn: DAY, sky: ['#B8C5D6', '#FFD6EC', '#ffc79e'] },
];
export const TOTAL = CH.reduce((s, c) => s + c.len, 0);
export const chapterAt = (t) => clamp(Math.floor(t), 0, CH.length - 1);
// screens scrolled <-> chapter time (integer part = chapter, fraction = progress in it)
export function scrollToT(u) { let i = 0; while (i < CH.length - 1 && u > CH[i].len) u -= CH[i++].len; return i + clamp(u / CH[i].len); }
export function tToScroll(t) { const i = chapterAt(t); let u = 0; for (let k = 0; k < i; k++) u += CH[k].len; return u + (t - i) * CH[i].len; }

/* keyframes: [[t, value], …] with smooth easing between */
export function track(keys) {
  return (t) => {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) return lerp(keys[i - 1][1], keys[i][1], smooth(keys[i - 1][0], keys[i][0], t));
    return keys[keys.length - 1][1];
  };
}
