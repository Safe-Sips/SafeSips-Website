// The long tube's route over the page, in page pixels (y down). It starts where the last letter ends (T, see `tail` in letters.js),
// runs around the content and ends in the big glass. Returns, per sample: x, y, z, radius r, length so far s, and the scroll position `key` at which the drink gets there.
//
// The line is drawn like a belt over a few wheels: every bend is part of a circle, and the belt runs straight from one circle to the next.
// So there is nothing to wobble: a bend is always round, a straight is always straight. Where they meet, the bend eases in and out.
// Text is avoided by where the wheels stand. Headings are in degrees on screen: 0 = right, 90 = down, 180 = left.
import { WORDS } from '../logo.mjs';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), D = Math.PI / 180, S = (d) => Math.sin(d * D), C = (d) => Math.cos(d * D);
const turn = (from, to, d) => (((to - from) * d) % 360 + 360) % 360; // degrees from one heading to another, turning right (d = 1) or left (d = -1)

// a wheel: centre, radius, and which way the line turns round it (1 = clockwise, -1 = the other way). Radius 0 is a point to go through.
const wheel = (x, y, q, d) => ({ x, y, q, d }), dot = (x, y) => wheel(x, y, 0, 1);
// the wheel that a line through (x, y) with heading h touches there
const on = (x, y, h, q, d) => wheel(x - d * q * S(h), y + d * q * C(h), q, d);
// heading of the straight from wheel a to wheel b
const between = (a, b) => { const x = b.x - a.x, y = b.y - a.y; return Math.atan2(y, x) / D - Math.asin(clamp((b.d * b.q - a.d * a.q) / (Math.hypot(x, y) || 1), -1, 1)) / D; };
// the wheel of radius q that joins two lines, each a point and a heading: it touches both
const join = (a, h, b, k, q, d) => { const m = S(k - h), u = -S(h) * a[0] + C(h) * a[1] + d * q, v = -S(k) * b[0] + C(k) * b[1] + d * q; return wheel((u * C(k) - v * C(h)) / m, (u * S(k) - v * S(h)) / m, q, d); };
const lane = (x, p, h, q, d) => join([x, 0], 90, p, h, q, d); // the same, between the lane at x and a line

// The belt itself, as points about `step` apart. Each point also gets the width over which its bend is eased, and `at[i]` is how far along wheel i is left.
function belt(w, step) {
  w = w.slice(); let h;
  for (;;) { // a wheel the belt would have to run right round to touch isn't needed: leave it out
    h = w.slice(1).map((b, i) => between(w[i], b));
    const i = w.findIndex((b, i) => i && i < w.length - 1 && b.q && turn(h[i - 1], h[i], b.d) > 335); if (i < 0) break; w.splice(i, 1);
  }
  const p = [], at = new Map(); let s = 0;
  const put = (x, y, sd) => { const l = p.at(-1), e = l ? Math.hypot(x - l[0], y - l[1]) : 0; if (l && e < 1e-6) return; p.push([x, y, (s += e), sd]); };
  const soft = (b) => Math.min(b.q * 0.3, 42), end = (b, g) => [b.x + b.d * b.q * S(g), b.y - b.d * b.q * C(g)];
  const line = (a, b, sa, sb) => { const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step)); for (let i = 1; i <= n; i++) { const t = i / n; put(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, sa + (sb - sa) * t); } };
  put(w[0].x, w[0].y, 0);
  for (let i = 1; i < w.length; i++) {
    const b = w[i]; line(end(w[i - 1], h[i - 1]), end(b, h[i - 1]), soft(w[i - 1]), soft(b));
    if (b.q && i < w.length - 1) { const a = turn(h[i - 1], h[i], b.d), n = Math.max(1, Math.round((a * D * b.q) / step)); for (let k = 1; k <= n; k++) put(...end(b, h[i - 1] + (b.d * a * k) / n), soft(b)); }
    at.set(b, s);
  }
  return { p, at, len: s };
}

// Evens the line out: bends ease in and out instead of starting all at once. Returns points at equal distances.
function ease({ p, len }, step) {
  const n = Math.max(2, Math.round(len / step)), m = p.length, h = len / (m - 1), out = []; // p is (nearly) evenly spaced
  let j = 0; const even = [];
  for (let i = 0; i < m; i++) { const s = i * h; while (j < m - 2 && p[j + 1][2] < s) j++; const t = clamp((s - p[j][2]) / (p[j + 1][2] - p[j][2] || 1), 0, 1); even.push(p[j].map((v, k) => v + (p[j + 1][k] - v) * t)); }
  // the width itself must change slowly too, or it leaves a dent where two bends meet; at both ends it shrinks to nothing, so they stay exactly where they are
  let wide = even.map((e, i) => Math.min(e[3], i * h * 0.3, (m - 1 - i) * h * 0.3));
  for (let i = 1; i < m; i++) wide[i] = Math.min(wide[i], wide[i - 1] + h * 0.16); for (let i = m - 2; i >= 0; i--) wide[i] = Math.min(wide[i], wide[i + 1] + h * 0.16);
  for (let q = 0; q < 2; q++) wide = wide.map((v, i) => { const k = Math.min(10, i, m - 1 - i); let t = 0; for (let j = i - k; j <= i + k; j++) t += wide[j]; return t / (2 * k + 1); });
  for (let i = 0; i <= n; i++) {
    const c = clamp((i / n) * (m - 1), 0, m - 1), a0 = Math.min(Math.floor(c), m - 2), sd = (wide[a0] + (wide[a0 + 1] - wide[a0]) * (c - a0)) / h, a = Math.floor(c), f = c - a;
    if (sd < 0.6) { const e = even[a], g = even[Math.min(a + 1, m - 1)]; out.push([e[0] + (g[0] - e[0]) * f, e[1] + (g[1] - e[1]) * f, c * h]); continue; }
    let x = 0, y = 0, sum = 0;
    for (let k = Math.max(0, Math.ceil(c - 3 * sd)); k <= Math.min(m - 1, c + 3 * sd); k++) { const g = Math.exp(-((k - c) ** 2) / (2 * sd * sd)); x += even[k][0] * g; y += even[k][1] * g; sum += g; }
    out.push([x / sum, y / sum, c * h]);
  }
  return out;
}

// From the last letter to the lane on the right (x = hi): down and once around where the hero has room for it, else in one wide bend back under the letter.
// `rest`: how far the drink has come when the page opens, as a wheel and a length before leaving it: at the bottom of the loop, clear of where it crosses itself.
function hero(L, T, hi) {
  const { W, r, text } = L, k = T.rad, h0 = turn(-90, Math.atan2(T.p[1] - T.q[1], T.p[0] - T.q[0]) / D, 1) - 90, top = L.words[1].b, below = L.gap.guess[1];
  // the first bend winds up from straight to its full curve, so the letter flows into it: wheels that get smaller, each picking up where the last one stops
  const start = (to, q) => {
    const d = to > h0 ? 1 : -1, w = []; let x = T.p[0] + C(h0) * k * 0.3, y = T.p[1] + S(h0) * k * 0.3, h = h0, left = turn(h0, to, d);
    for (const [f, a] of [[7, 3], [3.5, 4], [2.2, 5], [1.5, 6]]) { if (left < a * 2) break; const b = on(x, y, h, q * f, d); w.push(b); h += d * a; left -= a; x = b.x + d * b.q * S(h); y = b.y - d * b.q * C(h); }
    const b = on(x, y, h, q, d); return [...w, b];
  };
  // How close a line of wheels comes to the text in the hero and to the headline below it (sideways it may come a little closer: the lane is right beside the text). -1 if it touches another letter.
  const ask = { x: W / 2 - Math.min(530, W / 2 - L.g), r: W / 2 + Math.min(530, W / 2 - L.g), y: below, b: L.gap.pen[0] };
  const word = WORDS[1], box = L.words[1], f = box.w / word.box[2], ink = word.letters.slice(0, -1).flat(2).map(([x, y]) => [box.x + (x - word.box[0]) * f, box.y + (y - word.box[1]) * f]).filter((p) => p[1] > T.p[1] - k * 4);
  const near = (w, air = 2.4) => { // air: least distance to another letter, from centre line to centre line, in letter radii
    let d = 1e9; for (const [x, y] of belt([dot(T.p[0], T.p[1]), ...w, dot(hi, w.at(-1).y + 40)], 8).p) {
      for (const b of [text, ask]) d = Math.min(d, Math.hypot(1.6 * Math.max(b.x - x, 0, x - b.r), Math.max(b.y - y, 0, y - b.b)));
      if (y < top + k * 4) for (const p of ink) if (Math.hypot(p[0] - x, p[1] - y) < k * air) return -1;
    }
    return d;
  };
  const floor = Math.min(L.H, L.sec.guess.y) - r - clamp(W * 0.06, 34, 84) * 0.7; // the whole loop is there when the page opens, above the wave
  const max = Math.min(W * 0.115, 230), min = Math.max(r * 5, 56), room = Math.max(r * 1.6, 24); let best = null, most = -1e9;
  for (let q = max; q >= min; q *= 0.93) for (let a = 105; a <= 135; a += 5) for (let o = 40; o <= 60; o += 5) for (const e of [4.2, 3.7, 3.2, 2.8]) for (let f = 0; f <= 8; f++) { // a: heading on the way in, o: on the way out
    if (a - o < 62) continue;
    const w0 = start(a, k * e), b = w0.at(-1), go = k * 2 + f * Math.max(16, (below - top) * 0.06), loop = on(b.x + b.d * b.q * S(a) + C(a) * go, b.y - b.d * b.q * C(a) + S(a) * go, a, q, 1);
    if (loop.x - q < r + room || loop.y - q < top + r + room * 0.6 || loop.y + q > floor) continue;
    const last = lane(hi, [loop.x + q * S(o), loop.y - q * C(o)], o, q * 1.6, 1); if (last.x + last.q * S(o) < loop.x + q * 1.2 || last.y > ask.b - 120) continue;
    const v = (2 * q) / max + (e - 2.8) * 0.3 - Math.abs(a - o - 80) / 90 - Math.abs(loop.y - (top + (text.y > top + 300 ? text.y : below)) / 2) / (below - top); if (v + 0.3 <= most) continue; // can't win any more
    const d = near([...w0, loop, last], 2.85); if (d < r + room * 0.8) continue;
    if (v + Math.min(d / 200, 0.3) > most) { most = v + Math.min(d / 200, 0.3); best = [...w0, loop, last]; best.rest = [loop, (150 + o) * D * q]; }
  }
  if (best) return best;
  let w; for (const air of [11.2, 9, 6]) for (let q = clamp((hi - T.p[0]) * 0.4, k * 2.5, k * 5); q > k * 2.4; q *= 0.96) {
    const w0 = start(6, q), q2 = Math.max(Math.min(q * 1.5, W * 0.14), r * 6); w = [...w0, lane(hi, [w0.at(-1).x, w0.at(-1).y + q / C(6)], 6, q2, 1)]; w.rest = [w0.at(-1), 0]; if (near(w) > r + air) return w;
  }
  return w;
}

export function route(L, T) {
  const { W, H, r, g, gap, shot, phone: ph, map: m, mock, glass, mobile: mb } = L, lo = g * 0.48, hi = W - lo; // the two lanes: in the middle of the gutters
  const first = hero(L, T, hi), w = [dot(T.p[0], T.p[1]), ...first], cx = m.cx, cy = m.cy, mr = m.w / 2 + r * 0.9, hw = mock.w / 2; // the ring hugs the app's circle
  let ring;
  if (mb) {
    { // right to left, behind the pen
      const q = Math.min(W * 0.2, shot.h * 0.26, 150), a = 13, l = (hi - lo - 2 * q + 2 * q * S(a)) / C(a), d = l * S(a) + 2 * q * C(a), y = shot.y + shot.h * 0.45;
      w.push(wheel(hi - q, y - d / 2, q, 1), wheel(lo + q, y + d / 2, q, -1));
    }
    { // left to right, through the phone
      const q = Math.min(W * 0.21, 150); w.push(wheel(lo + q, ph.y + ph.h * 0.2, q, -1), wheel(hi - q, ph.y + ph.h * 0.84, q, 1));
    }
    // round the app: in on the right, round, and out on the left, the one the other turned half round. What happens behind the app stays there.
    const h = 166; let q = Math.min(W * 0.19, 130);
    const p = [cx + mr * C(h + 90), cy + mr * S(h + 90)];
    const q1 = mr * 0.42, q2 = mr * 0.34, a = -50, w1 = wheel(cx + (mr - q1) * C(a) * 0.98, cy + (mr - q1) * S(a) * 0.98, q1, -1), o = [2 * cx - p[0], 2 * cy - p[1]];
    while (q > r * 4.5 && (lane(hi, p, h, q, 1).y < L.appText.b + q * 0.3 || lane(lo, o, h, q, -1).y > L.appList.y - q * 0.12)) q *= 0.94;
    ring = wheel(cx, cy, mr, -1); w.push(lane(hi, p, h, q, 1), ring, w1, lane(w1.x - q1, o, h, q2, 1), lane(lo, o, h, q, -1));
  } else {
    { // from the right, between the glasses and the headline, and once behind the pen and back
      const a = [L.pill.r, L.pill.b], b = [L.pen.x, L.pen.y], p = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; let c, h;
      for (let k = 0.4; k <= 0.52; k += 0.02) { // as round as the gap allows
        const q = shot.h * k, s = Math.SQRT1_2 * q; c = wheel(Math.max(shot.x + shot.w * 0.17 + s, lo + q), shot.y + shot.h * 0.82 - s, q, -1); h = between(dot(...p), c);
        if ((b[0] - p[0]) * -S(h) + (b[1] - p[1]) * C(h) < -(r + 18)) break;
      }
      w.push(lane(hi, p, h, Math.min(W * 0.12, 230), 1), c);
    }
    // round the app: in from above, once round, and out below towards the left. What happens behind the app stays there.
    const a = 180 - Math.acos(clamp(hw / mr, 0, 1)) / D - 2, q1 = mr * 0.5, w1 = wheel(cx + (mr - q1) * C(a) * 1.02, cy + (mr - q1) * S(a) * 1.02, q1, 1), x = w1.x + q1;
    { // into the side of the phone, and out again lower down
      const q = ph.w * 0.3, c = w.at(-1), i = [ph.cx - ph.w * 0.44, 0], e = ph.w * 0.42; let h, o = [ph.cx - ph.w * 0.44, ph.y + ph.h * 0.84];
      for (let k = 0.3; k >= 0.1; k -= 0.02) { i[1] = ph.y + ph.h * k; h = between(c, dot(...i)); if ((L.phoneText.r - i[0]) * -S(h) + (L.phoneText.y - i[1]) * C(h) > r + 24) break; } // clear of the headline next to it
      let down, k; const drop = () => { const q2 = Math.min((mock.y - o[1]) * 0.68, (o[0] - x) * 0.6, 280); down = wheel(x + q2, mock.y - 6, q2, -1); k = between(dot(...o), down); }; drop();
      if (k < 148) { o = [ph.cx - ph.w * 0.16, ph.b - ph.h * 0.04]; drop(); } // too steep for its side: out at the bottom instead
      const t = turn(h, k, 1), far = ((o[1] - i[1]) * C(k) - (o[0] - i[0]) * S(k)) / -S(k - h); // far: from where it goes in to where the two lines would meet
      if (i[0] + far * C(h) < ph.cx + ph.w * 0.36) w.push(join(i, h, o, k, Math.min(ph.w * 0.34, (far * 0.8) / Math.tan((t * D) / 2)), 1), down);
      else w.push(on(i[0] + C(h) * e, i[1] + S(h) * e, h, q, 1), on(o[0] - C(k) * e, o[1] - S(k) * e, k, q, 1), down);
    }
    ring = wheel(cx, cy, mr, 1); const q = Math.min((gap.tonight[1] - mock.b) * 0.6, 210);
    w.push(w1, ring, wheel(lo + q, gap.tonight[1] - r - 12, q, -1));
  }
  { // down the left side, and into the last glass like a straw
    const h = 77, end = [glass.cx + glass.w * 0.1, glass.y + glass.h * 0.765 - r], side = mb ? L.join.b : gap.join[0];
    const p = mb ? [glass.x, glass.y - r - 6] : [L.join.r, gap.join[1] - r - 24]; let w1, w2, most = -1e9; // p: the corner it has to pass above
    for (let k = 0; k < 90; k++, p[1] -= 3) { // how high up it goes over: wherever both bends come out widest, and not too steep
      const q1 = Math.min((p[1] - side) * 0.72, mb ? 130 : 220), a = wheel(lo + q1, side + q1 * 0.2, q1, -1), g = between(a, dot(...p)); if (w1 && (g < 3 || q1 < r * 5)) break;
      let q2 = Math.min(W * 0.16, 260), c; do { c = join(p, g, end, h, q2, 1); q2 *= 0.96; } while (q2 > r * 4 && c.y - c.q * C(h) > glass.y - r); // straight again before it reaches the rim
      const v = Math.min(q1, c.q, 170) - Math.max(0, g - (mb ? 14 : 9)) * r; if (v > most) { most = v; w1 = a; w2 = c; }
    }
    w.push(w1, w2, dot(...end));
  }

  const b = belt(w, 2.5), line = ease(b, mb ? 4 : 7), n = line.length, o = { x: [], y: [], z: new Array(n).fill(0), r: [], s: [0] };
  for (const [x, y] of line) { o.x.push(x); o.y.push(y); }
  const taper = T.rad * 24; for (const [, , l] of line) { const t = clamp(l / taper, 0, 1); o.r.push(T.rad + (r - T.rad) * t * t * t * (t * (6 * t - 15) + 10)); }
  // where it crosses itself, the later strand climbs over the earlier one, and both take their time about it
  const seg = 5, hit = (a, b, c, d) => (o.x[b] - o.x[a]) * (o.y[c] - o.y[a]) - (o.y[b] - o.y[a]) * (o.x[c] - o.x[a]) > 0 !== (o.x[b] - o.x[a]) * (o.y[d] - o.y[a]) - (o.y[b] - o.y[a]) * (o.x[d] - o.x[a]) > 0;
  for (let i = 0; i + seg < n; i += seg) for (let j = i + seg * 3; j + seg < n; j += seg) {
    if (Math.abs(o.y[i] - o.y[j]) > 60 || Math.abs(o.x[i] - o.x[j]) > 60 || !hit(i, i + seg, j, j + seg) || !hit(j, j + seg, i, i + seg)) continue;
    const up = (o.r[i] + o.r[j]) * 0.57, reach = Math.min((j - i) * 0.46, (r * 18) / (line[1][2] - line[0][2]));
    for (const [c, v] of [[i + seg / 2, -1], [j + seg / 2, 1]]) for (let k = Math.max(0, Math.ceil(c - reach)); k <= Math.min(n - 1, c + reach); k++) o.z[k] += v * up * (0.5 + 0.5 * Math.cos((Math.PI * (k - c)) / reach)) * Math.min(1, k / 20);
  }
  for (let i = 1; i < n; i++) o.s.push(o.s[i - 1] + Math.hypot(o.x[i] - o.x[i - 1], o.y[i] - o.y[i - 1], o.z[i] - o.z[i - 1]));

  // At which scroll position does the drink reach each point? When the point is 64% down the screen; where the tube goes round and back up, the front moves on evenly, a little higher or lower on the screen.
  const hiK = new Float64Array(n), loK = new Float64Array(n), last = L.doc - H - 4; let key = new Float64Array(n);
  const seen = (i) => ![mock, ph].some((b) => Math.abs(o.x[i] - b.cx) < b.w * 0.44 && o.y[i] > b.y && o.y[i] < b.b); // out of sight behind the phone or the app it may be anywhere
  for (let i = 0, v = -1e9; i < n; i++) loK[i] = v = seen(i) ? Math.max(v, o.y[i] - H * 0.93) : v;
  for (let i = n - 1, v = last; i >= 0; i--) hiK[i] = v = seen(i) ? Math.min(v, o.y[i] - H * 0.15) : v;
  const rest = (b.at.get(first.rest[0]) ?? 0) - first.rest[1]; for (let i = 0; i < n; i++) if (line[i][2] < rest) hiK[i] = Math.min(hiK[i], 0); else loK[i] = Math.max(loK[i], 0);
  { let v = -1e9; const a = new Float64Array(n); for (let i = 0; i < n; i++) a[i] = v = Math.max(v, o.y[i] - H * 0.64); v = 1e9; for (let i = n - 1; i >= 0; i--) { v = Math.min(v, o.y[i] - H * 0.64); key[i] = (a[i] + v) / 2; } }
  for (let q = 0; q < 50; q++) { // even it out over long stretches first, then over shorter ones
    const wide = Math.round((H * (q < 36 ? 0.36 : 0.12)) / (line[1][2] - line[0][2])), sum = new Float64Array(n + 2 * wide + 2);
    for (let i = 0; i < n; i++) key[i] = clamp(key[i], Math.min(loK[i], hiK[i]), Math.max(loK[i], hiK[i]));
    const g0 = key[1] - key[0], g1 = key[n - 1] - key[n - 2], v = (i) => (i < 0 ? key[0] + g0 * i : i >= n ? key[n - 1] + g1 * (i - n + 1) : key[i]);
    for (let i = 0; i < sum.length - 1; i++) sum[i + 1] = sum[i] + v(i - wide);
    const next = new Float64Array(n); for (let i = 0; i < n; i++) next[i] = (sum[i + 2 * wide + 1] - sum[i]) / (2 * wide + 1); key = next;
  }
  for (let i = 0; i < n; i++) key[i] = Math.min(Math.max(key[i], i ? key[i - 1] : -1e9), last - (n - i) * 0.01);
  o.key = key; for (const k in o) o[k] = Float32Array.from(o[k]);
  // where along the tube the drink sets something off: just inside the phone, and once round the app
  let a = 0; while (a < n - 1 && !(o.x[a] > ph.x + ph.w * 0.12 && o.x[a] < ph.r && o.y[a] > ph.y + ph.h * 0.1 && o.y[a] < ph.b)) a++;
  let e = a; while (e < n - 1 && line[e][2] < (b.at.get(ring) ?? 0)) e++;
  return Object.assign(o, { n, marks: { phone: o.s[a], app: o.s[e] }, total: o.s[n - 1] });
}
