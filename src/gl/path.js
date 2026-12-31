// Turns the logo's pen strokes into tube samples, in hero pixels (y down).
import { WORDS, RADIUS, smooth } from '../logo.mjs';

export const SPAN = 2048; // most samples the GPU texture holds

export function buildLogo(boxes) {
  const o = { x: [], y: [], z: [], r: [], s: [] };
  let s = 0;
  const push = (x, y, z, rad) => {
    const n = o.x.length; if (n && rad >= 0 && o.r[n - 1] >= 0) s += Math.hypot(x - o.x[n - 1], y - o.y[n - 1], z - o.z[n - 1]);
    o.x.push(x); o.y.push(y); o.z.push(z); o.r.push(rad); o.s.push(s);
  };
  WORDS.forEach((w, wi) => {
    const b = boxes[wi], k = b.w / w.box[2], rad = RADIUS * k;
    w.strokes.forEach((st, si) => {
      const p = smooth(st, 5 / k).map(([x, y]) => [b.x + (x - w.box[0]) * k, b.y + (y - w.box[1]) * k]), z = si % 2 ? 0 : -rad * 0.12;
      // round ends are a few extra rings
      const cap = (a, c, out) => { const l = Math.hypot(a[0] - c[0], a[1] - c[1]) || 1, ux = (a[0] - c[0]) / l, uy = (a[1] - c[1]) / l, q = [0.3, 0.55, 0.76, 0.91, 0.975, 0.999]; for (const t of out ? q : q.reverse()) push(a[0] + ux * rad * t, a[1] + uy * rad * t, z, rad * Math.sqrt(1 - t * t)); };
      cap(p[0], p[1], false); for (const q of p) push(q[0], q[1], z, rad); cap(p.at(-1), p.at(-2), true);
      push(o.x.at(-1), o.y.at(-1), z, -1); // gap before the next stroke
    });
  });
  for (const k in o) o[k] = Float32Array.from(o[k]);
  return Object.assign(o, { n: Math.min(SPAN, o.x.length), total: s });
}
