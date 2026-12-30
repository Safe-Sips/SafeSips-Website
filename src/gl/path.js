// Lays the line out over the real page: letters first, then one long tube routed around the content.
import { WORDS, RADIUS, smooth } from '../logo.mjs';

export const SPAN = 2048; // samples the GPU can show at once
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export function layout() {
  const sy = scrollY, W = document.documentElement.clientWidth, H = innerHeight;
  const R = (q) => { const e = typeof q === 'string' ? document.querySelector(q) : q, b = e.getBoundingClientRect(); return { x: b.left, y: b.top + sy, w: b.width, h: b.height, r: b.right, b: b.bottom + sy, cx: b.left + b.width / 2, cy: b.top + sy + b.height / 2 }; };
  const words = [...document.querySelectorAll('.word')].map(R);
  const sec = {}; for (const e of document.querySelectorAll('.sec')) sec[e.id] = R(e);
  const L = { W, H, words, sec, mobile: W <= 920, port: W <= 920 && H > W * 0.9, graph: R('.graph'), pick: R('.hero fieldset').y, phone: R('.phone'), map: R('.map'), receipt: R('.receipt'), last: R('.last'),
    glasses: [...document.querySelectorAll('.glass')].map((g) => { const a = R(g), b = R(g.querySelector('span')); return { cx: a.cx, base: b.y - 16, top: a.y, w: a.w }; }) };
  L.r = clamp(W * 0.0145, 10, 21);
  L.pins = ['pen', 'inside'].map((id) => ({ id, top: sec[id].y, len: sec[id].h - H }));
  L.dark = Object.entries(sec).map(([id, s]) => [s.y, id === 'pen' || id === 'app' ? 1 : 0]);
  L.end = document.documentElement.scrollHeight - H;
  L.pen = penPose(L); L.in = insidePose(L);
  return L;
}

// Resting pose of the pen while the line coils around it (viewport px, y down).
function penPose({ W, H, port: mobile }) {
  const len = mobile ? Math.min(H * 0.74, W * 1.75) : Math.min(H * 1.12, W * 0.74), a = mobile ? 66 : 50, k = (a * Math.PI) / 180;
  const cx = W * (mobile ? 0.5 : 0.57), cy = H * (mobile ? 0.45 : 0.5);
  return { x: cx - (Math.cos(k) * len) / 2, y: cy + (Math.sin(k) * len) / 2, a, len };
}
// Close-up: only the lower part of the pen is on screen, turned to glass.
function insidePose({ W, H, port: mobile }) {
  return mobile ? { x: W * 0.5, y: H * 0.285, a: -90, len: Math.min(H * 1.25, W * 3) } : { x: W * 0.93, y: H * 0.515, a: 180, len: Math.min(W * 2.55, H * 4.4) };
}
export const along = (p, u, v = 0, z = 0) => { const k = (p.a * Math.PI) / 180, c = Math.cos(k), s = Math.sin(k); return [p.x + c * p.len * u + s * p.len * v, p.y - s * p.len * u + c * p.len * v, z * p.len]; };

export function buildLine(L) {
  const { W, H, sec, mobile: mb, port: pt, r, pins } = L;
  const o = { x: [], y: [], z: [], r: [], s: [], w0: [], w1: [], k: [], key: [], g: [], note: [] };
  let s = 0;
  const push = (x, y, z, rad, a = 0, b = 0, stiff = 0, note = -1) => {
    const n = o.x.length; if (n && rad >= 0 && o.r[n - 1] >= 0) s += Math.hypot(x - o.x[n - 1], y - o.y[n - 1], z - o.z[n - 1]);
    o.x.push(x); o.y.push(y); o.z.push(z); o.r.push(rad); o.s.push(s); o.w0.push(a); o.w1.push(b); o.k.push(stiff); o.key.push(-1); o.g.push(-1); o.note.push(note);
  };
  const gap = () => push(o.x.at(-1), o.y.at(-1), o.z.at(-1), -1);

  // letters: round caps are built from a few extra rings
  const strokes = []; let tail;
  WORDS.forEach((w, wi) => {
    const b = L.words[wi], k = b.w / w.box[2], rad = RADIUS * k;
    w.strokes.forEach((st, si) => {
      const p = smooth(st, 5 / k).map(([x, y]) => [b.x + (x - w.box[0]) * k, b.y + (y - w.box[1]) * k]);
      const last = wi === 1 && si === w.strokes.length - 1, z = si % 2 ? 0 : -rad * 0.12, id = strokes.length;
      const cap = (a, c, dir) => { const l = Math.hypot(a[0] - c[0], a[1] - c[1]) || 1, ux = (a[0] - c[0]) / l, uy = (a[1] - c[1]) / l; const q = [0, 0.3, 0.55, 0.76, 0.91, 0.975, 0.999]; for (const t of dir > 0 ? q.slice(1) : q.slice(1).reverse()) push(a[0] + ux * rad * t, a[1] + uy * rad * t, z, rad * Math.sqrt(1 - t * t), 0, 0, 1, id); };
      const from = s; cap(p[0], p[1], -1);
      for (const q of p) push(q[0], q[1], z, rad, 0, 0, 1, id);
      if (last) tail = { p: p.at(-1), q: p.at(-4), rad }; else { cap(p.at(-1), p.at(-2), 1); gap(); }
      strokes.push([from, s]);
    });
  });
  const letters = s, letterN = o.x.length;

  // the long line. Points: [x, y, z, radius, pinA, pinB, tag]
  const P = [], add = (x, y, z = 0, rad = r, a = 0, b = 0, g = -1) => P.push([x, y, z, rad, a, b, g]);
  const T = tail, h0 = sec.top, g0 = sec.guess;
  add(T.q[0], T.q[1], 0, T.rad); add(T.p[0], T.p[1], 0, T.rad);
  const tl = Math.hypot(T.p[0] - T.q[0], T.p[1] - T.q[1]) || 1, tx = (T.p[0] - T.q[0]) / tl, ty = (T.p[1] - T.q[1]) / tl, off = (d, dx, dy) => [T.p[0] + tx * T.rad * d + dx * T.rad, T.p[1] + ty * T.rad * d + dy * T.rad];
  const ex = W + r * 0.25; // hugging the right edge
  if (mb) {
    add(T.p[0] - T.rad * 1.6, T.p[1] + T.rad * 1.5, -20, T.rad * 0.95); add(T.p[0] + T.rad * 1.5, T.p[1] + T.rad * 3.1, -40, r * 1.1); add(W * 0.93, T.p[1] + T.rad * 3.6, -20); add(ex, T.p[1] + T.rad * 8);
    add(ex, h0.b - 60); add(ex - r, h0.b); add(ex, g0.y + H * 0.3); add(ex, g0.b - 80);
  } else {
    add(...off(1.6, 0, 0.22), -8, T.rad * 0.97); add(...off(3.2, 0, 1.1), -24, T.rad * 0.86); add(...off(5.6, 0, 3.6), -50, r * 1.12);
    const q = clamp(H * 0.1, 60, 96), lx = W * (W < 1200 ? 0.56 : 0.585), ly = Math.min(h0.b - q * 2.6, T.p[1] + H * 0.27);
    for (let i = 0; i <= 12; i++) { const a = (48 + (i / 12) * 318) * Math.PI / 180, k = 1 + 0.12 * (i / 12); add(lx + Math.cos(a) * q * k, ly + Math.sin(a) * q * k, -34 + i * 6); } add(lx + q * 1.5, h0.b - 50);
    add(W * 0.74, h0.b + H * 0.05, 0); add(W * 0.93, g0.y + H * 0.12); add(W * 0.968, g0.y + H * 0.4); add(W * 0.955, g0.b - H * 0.25);
  }
  // coil around the pen
  const pp = L.pen, y1 = pins[0].top, R1 = pp.len * 0.034 + r * 1.55, turns = pt ? 3 : 4, u0 = 0.9, u1 = 0.2;
  add(pt ? ex - r * 2 : W * 0.93, y1 - 40, 0, r, 0.0); add(pt ? W * 0.95 : W * 0.9, y1 + H * 0.02, 0, r, 1);
  for (let i = 0; i <= turns * 8; i++) {
    const t = i / (turns * 8), a = Math.PI * 0.28 + t * (turns * 2 + 0.85) * Math.PI, u = u0 + (u1 - u0) * t, q = along(pp, u, (Math.cos(a) * R1) / pp.len, (Math.sin(a) * R1) / pp.len);
    add(q[0], y1 + q[1], q[2], r, 1, 0, 1 + t);
  }
  const xb = pt ? W : W * 0.5;
  if (pt) add(W * 0.56, y1 + H * 0.755, 0, r, 1, 0, 2.03);
  add(xb - (pt ? 0 : 40), y1 + H * 0.88, 0, r, 1, 0, 2.04); add(xb + (pt ? 0 : W * 0.02), y1 + H - 30, 0, r, 1, 0, 2.05);
  // into the close-up, up to the fork
  const y2 = pins[1].top, ip = L.in;
  if (pt) { add(W * 1.0, y2 + 20, 0, r, 0, 1, 3); add(W * 0.985, y2 + H * 0.08, 0, r, 0, 1, 3); add(W * 0.95, y2 + H * 0.205, 0, r, 0, 1, 3.03); add(W * 0.68, y2 + H * 0.238, 0, r, 0, 1, 3.06); add(ip.x + 4, y2 + H * 0.258, 0, r * 0.9, 0, 1, 3.08); }
  else { add(W * 0.58, y2 + H * 0.045, 0, r, 0, 1, 3); add(W * 0.74, y2 + H * 0.12, 0, r, 0, 1, 3); add(W * 0.94, y2 + H * 0.2, 0, r, 0, 1, 3.03); add(W * 1.012, y2 + H * 0.37, 0, r, 0, 1, 3.05); add(W * 0.985, y2 + H * 0.485, 0, r, 0, 1, 3.07); }
  for (const [u, rr, k] of [[0.004, 0.0042, 3.09], [0.03, 0.0062, 3.11], [0.075, 0.0082, 3.14], [0.112, 0.0105, 3.17]]) { const q = along(ip, u); add(q[0], y2 + q[1], 0, rr * ip.len, 0, 1, k); }
  const cut = P.length; // the two rooms take over here
  const g = L.graph, base = g.y + g.h * 0.8, m = L.map, ph = L.phone;
  add(-90, y2 + H * 0.7, 0, r, 0, 1, 3.93); add(-90, y2 + H, 0, r, 0, 1, 3.95); add(-80, base - 160, 0, r); add(-60, base - 8, 0, r);
  for (let i = 0; i <= 10; i++) add(-10 + ((W + 20) * i) / 10, base, 0, r, 0, 0, 5 + i / 10);
  const wx = W + 90; add(wx, base + 60); add(wx, ph.y - 40);
  add(mb ? W + 6 : (ph.r + W) / 2 + 40, ph.y + ph.h * 0.34, 0); add(ph.cx, ph.cy, 0); add(ph.cx - 30, ph.b - 30, 0);
  // once around the map
  const mr = m.w / 2 + r * 0.55, a0 = -1.45, n = 24;
  add(mb ? W * 0.8 : W * 0.52, sec.app.y + (mb ? 20 : 30), 0);
  for (let i = 0; i <= n; i++) { const t = i / n, a = a0 - t * (Math.PI * 3 + a0); add(m.cx + Math.cos(a) * mr, m.cy + Math.sin(a) * mr, t * r * 2.6 - r * 1.3, r, 0, 0, 7 + t); }
  const ed = mb ? -r * 0.25 : r * 0.3, rc = L.receipt, la = L.last;
  add(m.cx - mr + 2, m.cy + mr * 0.5); add(ed, m.b + r * 5); add(ed, sec.tonight.y + 120); add(ed, sec.tonight.b - 120); add(ed + 4, sec.tab.y + 60); add(ed, rc.y - 60 > sec.tab.y + 90 ? rc.y - 40 : sec.tab.y + 160);
  add(rc.cx, rc.cy); add(rc.cx + 40, rc.b - 30); if (mb) add(W * 0.84, rc.b + 38);
  // and into the last glass, like a straw
  const gh = L.lastH = Math.min(la.h * 0.72, la.w * 0.95, 470), gb = L.lastB = la.b - gh * 0.05, gx = L.lastX = la.cx;
  if (mb) { add(ex, rc.b + 120); add(ex, Math.max(rc.b + 300, sec.tab.b - 200)); add(ex - 6, sec.join.y - 20); add(W * 0.86, la.y + 20); }
  else { add(W * 0.5, sec.tab.b - 50); add(W * 0.63, sec.join.y + 60); add(gx + gh * 0.36, gb - gh * 1.62); }
  add(gx + gh * 0.5, gb - gh * 1.3, 0); add(gx + gh * 0.24, gb - gh * 1.02, 0); add(gx - gh * 0.02, gb - gh * 0.5, 0); add(gx - gh * 0.17, gb - gh * 0.12, 0);

  // untagged points sit between the tagged stretches, so the tags never run backwards
  for (let i = 0, last = 0, run = 0; i < P.length; i++) { if (P[i][6] >= 0) { last = P[i][6]; run = 0; } else { run++; P[i][6] = last === 0 ? 0 : last < 5 ? 4.88 + run * 0.04 : last < 7 ? 6.1 + run * 0.1 : 8.2; } }
  const step = mb ? 6 : 10, emit = (list, skip) => { smooth(list, step).forEach((q, i) => { if (i >= skip) push(q[0], q[1], q[2], q[3], clamp(q[4], 0, 1), clamp(q[5], 0, 1)); if (i >= skip) o.g[o.g.length - 1] = q[6]; }); };
  emit(P.slice(0, cut), 0);
  { // drop the spline's lead-in: the letter already covers it
    let i = letterN, m = 1e9; for (let j = letterN; j < letterN + 40; j++) { const d = Math.hypot(o.x[j] - T.p[0], o.y[j] - T.p[1]); if (d < m) { m = d; i = j; } } i++;
    for (const k in o) o[k].splice(letterN, i - letterN);
    for (let j = letterN; j < o.s.length; j++) { o.s[j] = o.s[j - 1] + Math.hypot(o.x[j] - o.x[j - 1], o.y[j] - o.y[j - 1], o.z[j] - o.z[j - 1]); } s = o.s.at(-1);
  }
  const fork = s; gap(); emit(P.slice(cut), 0);

  // when does the drink reach each point? `key` is a scroll position, never decreasing
  let hi = -1; const N = o.x.length, lv = H * 0.64;
  for (let i = letterN; i < N; i++) {
    const t = o.g[i]; let k;
    if (o.w0[i] > 0.5) { const p = pins[0]; k = p.top + p.len * clamp(t < 2.02 ? (t - 1) * 0.86 : 0.93, 0, 1) - (t < 1 ? H * 0.3 : 0); }
    else if (o.w1[i] > 0.5) { const p = pins[1]; k = p.top + p.len * clamp((t - 3) * 1.0, 0, 1) - (t < 3.02 ? H * 0.2 : 0); }
    else if (t >= 5 && t <= 6) k = g.y - H * 0.62 + (t - 5) * H * 0.52;
    else if (t >= 7 && t <= 8) k = m.y - H * 0.6 + (t - 7) * Math.min(m.h, H * 0.8);
    else k = o.y[i] - lv;
    o.key[i] = hi = Math.max(hi, Math.min(k, L.end - 2 - (N - i) * 0.01));
  }
  for (const k in o) o[k] = Float32Array.from(o[k]);
  return Object.assign(o, { n: N, letters, letterN, strokes, fork, total: s });
}

// The two rooms inside the pen, in pen space so they can follow the pose.
export function rooms(L) {
  const p = L.in, w = p.len, mk = (sg) => [[0.108, 0, 0.0100], [0.124, 0.0035, 0.0092], [0.146, 0.0135, 0.0080], [0.172, 0.0155, 0.0085], [0.196, 0.0155, 0.0128], [0.225, 0.0155, 0.0134], [0.280, 0.0155, 0.0134], [0.302, 0.0155, 0.0126], [0.325, 0.0152, 0.0106], [0.350, 0.0145, 0.0084], [0.380, 0.0135, 0.0068]].map(([u, v, r]) => [u, v * sg, 0, r]);
  return [1, -1].map((sg) => { const q = smooth(mk(sg).map((a) => a.map((v) => v * w)), 6); let s = 0; return q.map((a, i) => { if (i) s += Math.hypot(a[0] - q[i - 1][0], a[1] - q[i - 1][1]); return [a[0] / w, a[1] / w, a[3] / w, s]; }); });
}
