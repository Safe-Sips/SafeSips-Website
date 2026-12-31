// Lays the glass tube out over the real page, in page pixels (y down): letters first, then one long tube routed around the content.
import { WORDS, RADIUS, smooth } from '../logo.mjs';

export const SPAN = 2048; // samples the GPU can show at once
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// Evens out how fast a line bends: walk it in equal steps, then let every point settle among its neighbours (less so near the ends, which stay put).
function ease(pts, step, w) {
  const at = [0]; for (let i = 1; i < pts.length; i++) at.push(at[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const len = at.at(-1), n = Math.round(len / step), h = len / n, q = []; let j = 0;
  for (let i = 0; i <= n; i++) { while (j < pts.length - 2 && at[j + 1] < i * h) j++; const t = clamp((i * h - at[j]) / (at[j + 1] - at[j] || 1), 0, 1); q.push(pts[j].map((v, k) => v + (pts[j + 1][k] - v) * t)); }
  return q.map((p, i) => {
    const sd = Math.min(w, i * h * 0.13, (n - i) * h * 0.3) / h; if (sd < 0.3) return p;
    const m = Math.min(Math.ceil(sd * 2.6), i, n - i), o = p.map(() => 0); let sum = 0;
    for (let d = -m; d <= m; d++) { const g = Math.exp((-d * d) / (2 * sd * sd)); sum += g; for (let k = 0; k < o.length; k++) o[k] += q[i + d][k] * g; }
    return o.map((v) => v / sum);
  });
}

export function layout() {
  const sy = scrollY, W = document.documentElement.clientWidth, H = Math.round(parseFloat(document.documentElement.style.getPropertyValue('--vh')) * 100) || innerHeight; // steady while a phone's address bar comes and goes
  const R = (q) => { const b = (typeof q === 'string' ? document.querySelector(q) : q).getBoundingClientRect(); return { x: b.left, y: b.top + sy, w: b.width, h: b.height, r: b.right, b: b.bottom + sy, cx: b.left + b.width / 2, cy: b.top + sy + b.height / 2 }; };
  const sec = {}; for (const e of document.querySelectorAll('.sec')) sec[e.id] = R(e);
  // the free band above each section: from where the text before it ends to where its own begins
  const gap = {}; let end = 0; for (const e of document.querySelectorAll('.sec')) { const k = [...e.children].filter((x) => !x.classList.contains('wave') && x.offsetHeight).map(R); gap[e.id] = [end, Math.min(...k.map((q) => q.y))]; end = Math.max(...k.map((q) => q.b)); }
  return { W, H, sec, gap, words: [...document.querySelectorAll('.word')].map(R), mobile: W <= 920, r: clamp(W * 0.0145, 10, 21), text: R('.hero-t'), ask: Math.max(...[...document.querySelectorAll('.guess-t .fit')].map((e) => R(e).r)), shot: R('.shot'), phone: R('.phone'), map: R('.map'), last: R('.last'), glass: R('.last img:nth-child(3)'), doc: document.documentElement.scrollHeight };
}

export function buildLine(L) {
  const { W, H, sec, mobile: mb, r } = L, o = { x: [], y: [], z: [], r: [], s: [], k: [] };
  let s = 0;
  const push = (x, y, z, rad, stiff = 0) => {
    const n = o.x.length; if (n && rad >= 0 && o.r[n - 1] >= 0) s += Math.hypot(x - o.x[n - 1], y - o.y[n - 1], z - o.z[n - 1]);
    o.x.push(x); o.y.push(y); o.z.push(z); o.r.push(rad); o.s.push(s); o.k.push(stiff);
  };

  // letters: round ends are built from a few extra rings
  let T;
  WORDS.forEach((w, wi) => {
    const b = L.words[wi], k = b.w / w.box[2], rad = RADIUS * k;
    w.strokes.forEach((st, si) => {
      const p = smooth(st, 5 / k).map(([x, y]) => [b.x + (x - w.box[0]) * k, b.y + (y - w.box[1]) * k]), z = si % 2 ? 0 : -rad * 0.12, last = wi === 1 && si === w.strokes.length - 1;
      const cap = (a, c, out) => { const l = Math.hypot(a[0] - c[0], a[1] - c[1]) || 1, ux = (a[0] - c[0]) / l, uy = (a[1] - c[1]) / l, q = [0.3, 0.55, 0.76, 0.91, 0.975, 0.999]; for (const t of out ? q : q.reverse()) push(a[0] + ux * rad * t, a[1] + uy * rad * t, z, rad * Math.sqrt(1 - t * t), 1); };
      cap(p[0], p[1], false); for (const q of p) push(q[0], q[1], z, rad, 1);
      if (last) T = { p: p.at(-1), q: p.at(-4), rad }; else { cap(p.at(-1), p.at(-2), true); push(o.x.at(-1), o.y.at(-1), z, -1); }
    });
  });
  const letters = s, letterN = o.x.length;

  // the long line: [x, y, z, radius]
  const P = [], add = (x, y, z = 0, rad = r) => P.push([x, y, z, rad]);
  const { top: h0, guess: g0, app, tonight, faq, join } = sec, c = L.shot, ph = L.phone, m = L.map, g = L.glass;
  const tl = Math.hypot(T.p[0] - T.q[0], T.p[1] - T.q[1]) || 1, tx = (T.p[0] - T.q[0]) / tl, ty = (T.p[1] - T.q[1]) / tl;
  const right = W + r * 0.25, left = -r * 0.25;
  const ring = (rx, ry, from, to) => { for (let i = 0; i <= 4; i++) { const a = ((from + ((to - from) * i) / 4) * Math.PI) / 180; add(c.cx + Math.cos(a) * rx, c.cy + Math.sin(a) * ry); } }; // around the pen
  // Bends are drawn like a toy car would drive them: straight bits and round corners that always meet head on. Angles in degrees, 0 = right, 90 = down; m = -1 mirrors left and right.
  const S = (d) => Math.sin((d * Math.PI) / 180), C = (d) => Math.cos((d * Math.PI) / 180);
  const drive = (x, y, h, m = 1) => ({
    x, y, h,
    go(l) { if (l > 1) { this.x += m * C(this.h) * l; this.y += S(this.h) * l; add(this.x, this.y); } return this; },
    turn(q, to, z0 = 0, z1 = 0, r0 = r, r1 = r) { const f = this.h, e = Math.sign(to - f), k = Math.max(2, Math.ceil(Math.abs(to - f) / 24)), cx = this.x - m * e * S(f) * q, cy = this.y + e * C(f) * q; for (let i = 1; i <= k; i++) { const v = i / k, a = f + (to - f) * v; add(this.x = cx + m * e * S(a) * q, this.y = cy - e * C(a) * q, z0 + (z1 - z0) * v, r0 + (r1 - r0) * v); } this.h = to; return this; },
  });
  // straight down at x0, over to x1 and straight down again
  const swing = (x0, y0, x1, y1) => { const w = Math.abs(x1 - x0), h = y1 - y0; let t = 78; while (t > 20 && h * S(t) - w * C(t) > w) t -= 4; const q = (h * S(t) - w * C(t)) / (2 * (1 - C(t))); add(x0, y0); drive(x0, y0, 90, Math.sign(x1 - x0)).turn(q, 90 - t).go((w - 2 * q * (1 - C(t))) / S(t)).turn(q, 90); };
  // phones: from one edge to the other (d = 1 goes right) through the free band above a section, with a loop on the way where there is room
  const cross = (id, d, loop) => {
    const [a, b] = L.gap[id], g = b - a, from = d > 0 ? left : right, to = d > 0 ? right : left, q = Math.min(g * 0.31, W * 0.18, 84);
    if (!loop) return swing(from, a - 36, to, b + 26);
    const w = Math.abs(to - from), t = Math.min(11, (Math.atan(80 / w) * 180) / Math.PI), cx = w * 0.53, cy = a + r + 4 + q + Math.max(0, g - 2 * q - 100) * 0.35, q1 = 62, q2 = 54, l = (cx - q * S(t) - q1 * (1 + S(t))) / C(t); // l: the straight before the loop
    const v = drive(from, cy + q * C(t) + l * S(t) - q1 * C(t), 90, d); add(v.x, v.y); v.turn(q1, -t).go(l).turn(q, t - 360, -30, 30); v.h = t;
    v.go((w - d * (v.x - from) - q2 * (1 - S(t))) / C(t)).turn(q2, 90);
  };
  add(T.q[0], T.q[1], 0, T.rad); add(T.p[0], T.p[1], 0, T.rad);
  const head = (Math.atan2(ty, tx) * 180) / Math.PI, start = drive(T.p[0], T.p[1], head < 0 ? head + 360 : head), top = L.words[1].b, room = (mb ? L.text.y : h0.b) - top;
  if (mb && room <= 260) start.turn(clamp((L.text.y - T.p[1] - r - 8) / 2, T.rad * 1.4, T.rad * 3), 0, 0, -30, T.rad, r).go(right - 46 - start.x).turn(46, 90); // back under the last letter
  else { // down from the last letter and once around, where the hero is free
    const q = Math.min(clamp(room * 0.3, 64, 165), mb ? 165 : Math.max(64, (T.p[0] - L.text.r) * 0.25)), ly = top + room * (mb ? 0.52 : 0.5);
    start.turn(T.rad * 3.8, 110, 0, -36, T.rad, r); start.go((ly + q * C(70) - start.y) / S(110)).turn(q, 430, -36, 36); start.h = 70;
  }
  if (mb) {
    if (room > 260) add(right, start.y + (h0.b - start.y) * 0.6);
    add(right, L.gap.guess[0] - 90); cross('guess', -1); add(left, g0.b - 90);
    ring(right - W / 2, c.h * 0.5 + r * 0.6, -62, 0); add(right, c.b + 90); add(right, L.gap.phone[0] - 90); cross('phone', -1);
    add(left, ph.y - 60); add(left + 4, ph.y + ph.h * 0.12); add(ph.x + ph.w * 0.3, ph.y + ph.h * 0.3);
  } else {
    add(Math.max(W * 0.955, Math.min(right, L.ask + r * 1.5)), g0.y + H * (L.ask > W * 0.9 ? 0.1 : 0.26)); add(W * 0.968, g0.cy); add(W * 0.94, g0.b - H * 0.2);
    // around the picture of the pen
    add(W * 0.7, g0.b + 4); ring(Math.min(c.h * 0.47, c.cx - r * 3), c.h * 0.5 + r * 1.6, -82, -272);
    add(ph.x - W * 0.09, ph.y - 50); add(ph.x + ph.w * 0.12, ph.y + ph.h * 0.14);
  }
  add(ph.cx, ph.cy); add(ph.cx - 30, ph.b - 30);
  // once around the map, on and off it at a tangent
  const mr = m.w / 2 + r * 0.55, on = mb ? [right, m.y - mr * 0.42] : [W * 0.52, app.y + 30], away = [left, m.b + r * 5];
  const touch = (p, e) => Math.atan2(p[1] - m.cy, p[0] - m.cx) + e * Math.acos(clamp(mr / Math.hypot(p[0] - m.cx, p[1] - m.cy), 0, 1)), a0 = touch(on, -1), a1 = touch(away, 1) - Math.PI * 4;
  if (mb) { add(W * 0.86, app.y + 10); add(right, app.y + 90); } add(...on);
  for (let i = 0; i <= 24; i++) { const t = i / 24, a = a0 + t * (a1 - a0); add(m.cx + Math.cos(a) * mr, m.cy + Math.sin(a) * mr, t * r * 2.6 - r * 1.3); }
  add(...away);
  if (mb) { add(left, L.gap.tonight[0] - 90); cross('tonight', 1, true); add(right, tonight.y + tonight.h * 0.5); cross('faq', -1); add(left, faq.y + faq.h * 0.5); cross('join', 1, true); }
  else { add(left, tonight.y + 120); add(left, tonight.b - 120); add(left, faq.y + 120); add(left, faq.b - 170); }
  // and into the last glass, like a straw
  if (mb) { add(right, join.y + 260); swing(right, g.y - 128, g.cx + g.w * 0.04, g.y + g.h * 0.5); }
  else {
    const e = g.y - join.y, q = e * 0.5, l = e * 0.2, t = 112; add(W * 0.22, faq.b - 46);
    const x = g.cx + g.w * 0.2 - q * (S(t) - S(6)) - l * C(t), v = drive(x, join.y + e * 0.11, 6); add(v.x, v.y); v.turn(q, t).go(l);
    add(g.cx - g.w * 0.03, g.y + g.h * 0.5);
  }
  add(g.cx - g.w * (mb ? 0.02 : 0.14), g.y + g.h * 0.84);
  ease(smooth(P, 4), mb ? 6 : 10, r * 2).forEach((q) => push(...q));
  { // drop the spline's lead-in: the letter already covers it
    let i = letterN, best = 1e9; for (let j = letterN; j < letterN + 40; j++) { const e = Math.hypot(o.x[j] - T.p[0], o.y[j] - T.p[1]); if (e < best) { best = e; i = j; } } i++;
    for (const k in o) o[k].splice(letterN, i - letterN);
    for (let j = letterN; j < o.s.length; j++) o.s[j] = o.s[j - 1] + Math.hypot(o.x[j] - o.x[j - 1], o.y[j] - o.y[j - 1], o.z[j] - o.z[j - 1]);
  }

  // At which scroll position does the drink reach each point? Never decreasing, and spread out where the tube loops back up.
  const n = o.x.length, hi = new Float32Array(n), lo = new Float32Array(n), key = new Float32Array(n).fill(-1), end = L.doc - H - 2;
  for (let i = letterN, v = -1e9; i < n; i++) hi[i] = v = Math.max(v, o.y[i] - H * 0.64);
  for (let i = n - 1, v = 1e9; i >= letterN; i--) lo[i] = v = Math.min(v, o.y[i] - H * 0.64);
  const w = 40, mid = (i) => { i = clamp(i, letterN, n - 1); return (hi[i] + lo[i]) / 2; };
  let sum = 0; for (let j = -w; j <= w; j++) sum += mid(letterN + j);
  for (let i = letterN; i < n; i++) { key[i] = Math.min(sum / (2 * w + 1), end - (n - i) * 0.01); sum += mid(i + w + 1) - mid(i - w); }
  for (const k in o) o[k] = Float32Array.from(o[k]);
  // where along the tube the drink sets something off: just inside the phone, and once round the app
  let a = letterN; while (a < n - 1 && !(o.x[a] > ph.x && o.x[a] < ph.r && o.y[a] > ph.y + ph.h * 0.12 && o.y[a] < ph.b)) a++;
  let b = a; while (b < n - 1 && Math.hypot(o.x[b] - m.cx, o.y[b] - m.cy) > mr + r) b++;
  const marks = { phone: o.s[a], app: o.s[b] + mr * Math.PI * 1.5 };
  return Object.assign(o, { n, marks, letters, letterN, key, total: o.s[n - 1] });
}
