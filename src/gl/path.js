// Lays the glass tube out over the real page, in page pixels (y down): letters first, then one long tube routed around the content.
import { WORDS, RADIUS, smooth } from '../logo.mjs';

export const SPAN = 2048; // samples the GPU can show at once
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export function layout() {
  const sy = scrollY, W = document.documentElement.clientWidth, H = Math.round(parseFloat(document.documentElement.style.getPropertyValue('--vh')) * 100) || innerHeight; // steady while a phone's address bar comes and goes
  const R = (q) => { const b = (typeof q === 'string' ? document.querySelector(q) : q).getBoundingClientRect(); return { x: b.left, y: b.top + sy, w: b.width, h: b.height, r: b.right, b: b.bottom + sy, cx: b.left + b.width / 2, cy: b.top + sy + b.height / 2 }; };
  const sec = {}; for (const e of document.querySelectorAll('.sec')) sec[e.id] = R(e);
  // the free band above each section: from where the text before it ends to where its own begins
  const gap = {}; let end = 0; for (const e of document.querySelectorAll('.sec')) { const k = [...e.children].filter((x) => !x.classList.contains('wave') && x.offsetHeight).map(R); gap[e.id] = [end, Math.min(...k.map((q) => q.y))]; end = Math.max(...k.map((q) => q.b)); }
  return { W, H, sec, gap, words: [...document.querySelectorAll('.word')].map(R), mobile: W <= 920, r: clamp(W * 0.0145, 10, 21), text: R('.hero-t'), shot: R('.shot'), phone: R('.phone'), map: R('.map'), last: R('.last'), glass: R('.last img:nth-child(3)'), doc: document.documentElement.scrollHeight };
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
  const tl = Math.hypot(T.p[0] - T.q[0], T.p[1] - T.q[1]) || 1, tx = (T.p[0] - T.q[0]) / tl, ty = (T.p[1] - T.q[1]) / tl, off = (d, dy) => [T.p[0] + tx * T.rad * d, T.p[1] + ty * T.rad * d + dy * T.rad];
  const right = W + r * 0.25, left = -r * 0.25;
  const ring = (rx, ry, from, to) => { for (let i = 0; i <= 4; i++) { const a = ((from + ((to - from) * i) / 4) * Math.PI) / 180; add(c.cx + Math.cos(a) * rx, c.cy + Math.sin(a) * ry); } }; // around the pen
  // phones: from one edge to the other (d = 1 goes right) through the free band above a section, with a loop on the way where there is room
  const cross = (id, d, loop) => {
    const [a, b] = L.gap[id], g = b - a, x = (f) => (d > 0 ? W * f : W * (1 - f)), from = d > 0 ? left : right, to = d > 0 ? right : left, q = Math.min((g - r * 5) / 2, W * 0.19, 84);
    add(from, a - 40);
    if (loop && q > 34) {
      const cy = a + g * 0.47 - r * 0.4; add(x(0.1), cy + q * 0.35);
      for (let i = 0; i <= 12; i++) { const t = ((118 - (i / 12) * 416) * Math.PI) / 180; add(x(0.5) + d * Math.cos(t) * q, cy + Math.sin(t) * q, i * 5 - 30); }
      add(x(0.86), cy + q * 0.92);
    } else { add(x(0.12), a + g * 0.2); add(x(0.5), a + g * 0.43); add(x(0.87), a + g * 0.65); }
    add(to, b - r * 0.5); add(to, b + 90);
  };
  add(T.q[0], T.q[1], 0, T.rad); add(T.p[0], T.p[1], 0, T.rad);
  if (mb) {
    const top = L.words[1].b, room = L.text.y - top;
    add(T.p[0] - T.rad * 1.6, T.p[1] + T.rad * 1.5, -20, T.rad * 0.95); add(T.p[0] + T.rad * 1.5, T.p[1] + T.rad * 3.1, -40, r * 1.1);
    if (room > 260) { const q = Math.min(room * 0.27, 150), lx = W * 0.62, ly = top + room * 0.52; for (let i = 0; i <= 12; i++) { const a = ((-20 + (i / 12) * 330) * Math.PI) / 180, k = 1 + 0.12 * (i / 12); add(lx + Math.cos(a) * q * k, ly + Math.sin(a) * q * k, -34 + i * 6); } add(W * 0.93, ly + q * 0.2); add(right, ly + q * 1.5); } // a loop where a tall screen leaves room
    else { add(W * 0.93, T.p[1] + T.rad * 3.6, -20); add(right, T.p[1] + T.rad * 8); }
    add(right, L.gap.guess[0] - 90); cross('guess', -1); add(left, g0.b - 90);
    ring(W / 2 - r - 8, c.h * 0.5 + r * 0.6, -62, 4); add(right, c.cy + c.h * 0.34); add(right, c.b + 90); add(right, L.gap.phone[0] - 90); cross('phone', -1);
    add(left, ph.y - 60); add(left + 4, ph.y + ph.h * 0.12); add(ph.x + ph.w * 0.3, ph.y + ph.h * 0.3);
  } else {
    // down from the last letter and once around, in the free half of the hero
    add(...off(1.6, 0.22), -8, T.rad * 0.97); add(...off(3.2, 1.1), -24, T.rad * 0.86); add(...off(5.6, 3.4), -50, r * 1.12);
    const top = L.words[1].b, room = h0.b - top, q = clamp(room * 0.27, 60, 150), lx = Math.max(W * 0.68, L.text.r + q + 60), ly = top + room * 0.5;
    for (let i = 0; i <= 12; i++) { const a = ((48 + (i / 12) * 318) * Math.PI) / 180, k = 1 + 0.12 * (i / 12); add(lx + Math.cos(a) * q * k, ly + Math.sin(a) * q * k, -34 + i * 6); }
    add(lx + q * 1.5, h0.b - 40); add(W * 0.93, g0.y + H * 0.12); add(W * 0.968, g0.cy); add(W * 0.94, g0.b - H * 0.2);
    // around the picture of the pen
    add(W * 0.7, g0.b + 4); ring(Math.min(c.h * 0.47, c.cx - r * 3), c.h * 0.5 + r * 1.6, -82, -272);
    add(W * 0.6, sec.phone.y + 34); add(ph.x - 20, ph.y + 10); add(ph.cx, ph.y + ph.h * 0.3);
  }
  add(ph.cx, ph.cy); add(ph.cx - 30, ph.b - 30);
  // once around the map
  const mr = m.w / 2 + r * 0.55, a0 = -1.45;
  if (mb) { add(W * 0.86, app.y + 10); add(right, app.y + 90); add(right, m.y - mr * 0.5); } else add(W * 0.52, app.y + 30);
  for (let i = 0; i <= 24; i++) { const t = i / 24, a = a0 - t * (Math.PI * 3 + a0); add(m.cx + Math.cos(a) * mr, m.cy + Math.sin(a) * mr, t * r * 2.6 - r * 1.3); }
  add(m.cx - mr + 2, m.cy + mr * 0.5); add(left, m.b + r * 5);
  if (mb) { add(left, L.gap.tonight[0] - 90); cross('tonight', 1, true); add(right, tonight.y + tonight.h * 0.5); cross('faq', -1); add(left, faq.y + faq.h * 0.5); cross('join', 1, true); }
  else { add(left, tonight.y + 120); add(left, tonight.b - 120); add(left, faq.y + 120); add(left, faq.b - 170); }
  // and into the last glass, like a straw
  if (mb) { add(right, join.y + 260); add(right, g.y - 150); add(W * 0.9, g.y - 78); add(g.cx + g.w * 0.75, g.y - 52); }
  else { add(W * 0.22, faq.b - 46); add(W * 0.56, join.y + 26); const e = g.y - join.y; add(g.cx + g.w * 0.75, join.y + e * 0.2); add(g.cx + g.w * 1.16, join.y + e * 0.42); add(g.cx + g.w * 1.02, join.y + e * 0.66); add(g.cx + g.w * 0.52, g.y - g.h * 0.12); }
  add(g.cx + g.w * 0.2, g.y + g.h * 0.08); add(g.cx - g.w * 0.03, g.y + g.h * 0.5); add(g.cx - g.w * 0.14, g.y + g.h * 0.84);
  smooth(P, mb ? 6 : 10).forEach((q) => push(...q));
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
