import { Geometry } from 'ogl';

// Turn a profile [[radius, y], …] around the y axis. The y value is also passed as `u`.
export function lathe(gl, prof, seg = 48, extra = []) {
  const P = [], N = [], U = [], I = [];
  const ring = (r, y, nr, ny) => { for (let j = 0; j <= seg; j++) { const a = (j / seg) * Math.PI * 2, s = Math.sin(a), c = Math.cos(a); P.push(r * s, y, r * c); N.push(nr * s, ny, nr * c); U.push(y); } };
  for (let i = 0; i < prof.length - 1; i++) {
    const [r0, y0] = prof[i], [r1, y1] = prof[i + 1];
    const face = (a, b) => { const dr = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dr, dy) || 1; return [dy / l, -dr / l]; };
    const n = face(prof[i], prof[i + 1]);
    const pn = i ? face(prof[i - 1], prof[i]) : n, nn = i < prof.length - 2 ? face(prof[i + 1], prof[i + 2]) : n;
    const soft = (m) => (n[0] * m[0] + n[1] * m[1] > 0.8 ? [n[0] + m[0], n[1] + m[1]] : n); // smooth gentle bends, keep hard edges
    const k = P.length / 3; ring(r0, y0, ...soft(pn)); ring(r1, y1, ...soft(nn));
    for (let j = 0; j < seg; j++) { const a = k + j, b = a + 1, c = a + seg + 1, d = c + 1; I.push(a, b, c, b, d, c); }
  }
  for (const g of extra) { const k = P.length / 3; P.push(...g.P); N.push(...g.N); U.push(...g.U); I.push(...g.I.map((v) => v + k)); }
  return geo(gl, { P, N, U, I });
}

export const geo = (gl, { P, N, U, I }) => new Geometry(gl, {
  position: { size: 3, data: new Float32Array(P) }, normal: { size: 3, data: new Float32Array(N) }, u: { size: 1, data: new Float32Array(U) },
  index: { data: P.length / 3 > 65535 ? new Uint32Array(I) : new Uint16Array(I) },
});

// Rounded box as raw arrays; every vertex gets the same `u` tag.
export function box(w, h, d, r, tag = 3, at = [0, 0, 0], n = 5) {
  const P = [], N = [], U = [], I = [], H = [w / 2, h / 2, d / 2];
  for (let f = 0; f < 6; f++) {
    const ax = f >> 1, s = f & 1 ? 1 : -1, b = (ax + 1) % 3, c = (ax + 2) % 3, k = P.length / 3;
    const steps = [-1, ...Array.from({ length: n }, (_, i) => Math.min(-1e-9, -1 + (i + 1) / n)), ...Array.from({ length: n + 1 }, (_, i) => i / n)];
    const grid = steps.map((t) => t); // two bands of subdivision near the edges
    const pos = (t, e) => (t < 0 ? -H[e] + (t + 1) * r : H[e] - (1 - t) * r);
    for (const i of grid) for (const j of grid) {
      const p = [0, 0, 0]; p[ax] = s * H[ax]; p[b] = pos(i, b); p[c] = pos(j, c);
      const q = p.map((v, e) => Math.max(-H[e] + r, Math.min(H[e] - r, v))), m = p.map((v, e) => v - q[e]), l = Math.hypot(...m) || 1;
      for (let e = 0; e < 3; e++) { P.push(q[e] + (m[e] / l) * r + at[e]); N.push(m[e] / l); }
      U.push(tag);
    }
    const g = grid.length;
    for (let i = 0; i < g - 1; i++) for (let j = 0; j < g - 1; j++) { const a = k + i * g + j, q = [a, a + g, a + 1, a + 1, a + g, a + g + 1]; I.push(...(s > 0 ? q : q.reverse())); }
  }
  return { P, N, U, I };
}

// Pen, 1 unit long, tip at y = 0. Same proportions as the pen in the SafeSips reel.
export const PEN_R = 0.034;
export function penGeo(gl) {
  const prof = [[0, 0], [0.004, 0.0006], [0.0064, 0.004], [0.0075, 0.012], [0.0092, 0.04], [0.0112, 0.07], [0.0145, 0.096], [0.0172, 0.105], [0.0205, 0.116], [0.0248, 0.14], [0.0285, 0.175], [0.0313, 0.22], [0.033, 0.28], [0.034, 0.345], [0.034, 0.3955], [0.0346, 0.397], [0.0346, 0.4175], [0.034, 0.419], [0.034, 0.901], [0.0332, 0.9025], [0.0332, 0.9075], [0.034, 0.909], [0.034, 0.982], [0.0326, 0.991], [0.0295, 0.997], [0.025, 1], [0, 1]];
  const clip = [box(0.0135, 0.27, 0.0048, 0.0022, 3, [0, 0.80, 0.0445]), box(0.0135, 0.017, 0.0165, 0.0022, 3, [0, 0.927, 0.0385]), box(0.0135, 0.012, 0.0105, 0.0022, 3, [0, 0.672, 0.0405])];
  return lathe(gl, prof, 56, clip);
}

// Tumbler, 1 unit tall, standing on y = 0.
const RT = 0.355, RB = 0.292, W = 0.02, rOut = (y) => RB + (RT - RB) * y;
export const GLASS = { rOut };
export const cupGeo = (gl) => lathe(gl, [[0, 0.004], [RB - 0.03, 0], [RB - 0.006, 0.008], [rOut(0.03), 0.03], [rOut(0.5), 0.5], [rOut(0.985), 0.985], [rOut(1) - 0.006, 1], [rOut(1) - W + 0.004, 0.996], [rOut(0.98) - W, 0.98], [rOut(0.5) - W, 0.5], [rOut(0.1) - W, 0.1], [rOut(0.075) - 0.05, 0.075], [0, 0.07]], 72);
export const liquidGeo = (gl) => lathe(gl, [[0, 0.078], [rOut(0.08) - 0.06, 0.08], [rOut(0.105) - W - 0.002, 0.105], [rOut(0.5) - W - 0.002, 0.5], [rOut(1) - W - 0.002, 1]], 72);
export const iceGeo = (gl) => geo(gl, box(1, 1, 1, 0.16, 0, [0, 0, 0], 4));
export function discGeo(gl) { const P = [0, 0, 0], N = [0, 0, 1], U = [0], I = []; for (let i = 0; i <= 40; i++) { const a = (i / 40) * Math.PI * 2; P.push(Math.cos(a), Math.sin(a), 0); N.push(0, 0, 1); U.push(0); if (i) I.push(0, i, i + 1); } return geo(gl, { P, N, U, I }); }
