// The SAFE SIPS lettering. Every letter is one piece of glass: a few pen strokes (centre lines), and a field that melts them into a single shape.
// The build traces that shape into SVG, the 3D scene shades the very same field, so both always line up.
export const RADIUS = 22.5;

const rad = Math.PI / 180;
// One pen stroke: a start, a heading (0 = right, 90 = down) and bits of [length, turn in degrees]. The bends ease into each other, so curves never pinch. Returns points, about 3 apart.
function pen(x, y, head, ...bits) {
  const len = bits.reduce((a, b) => a + b[0], 0), n = Math.round(len / 3), h = len / n, bend = [], sd = 11 / h, out = [[x, y]];
  for (let i = 0; i < n; i++) { let u = (i + 0.5) * h, k = 0; while (k < bits.length - 1 && u > bits[k][0]) u -= bits[k++][0]; bend.push((bits[k][1] / bits[k][0]) * h); }
  for (let i = 0; i < n; i++) {
    let v = 0, sum = 0; for (let d = -Math.ceil(sd * 3); d <= sd * 3; d++) { const g = Math.exp((-d * d) / (2 * sd * sd)); sum += g; v += (bend[i + d] ?? bend[i + d < 0 ? 0 : n - 1]) * g; }
    v /= sum; const a = (head + v / 2) * rad; head += v; out.push([(x += Math.cos(a) * h), (y += Math.sin(a) * h)]);
  }
  return out;
}
// where a stroke first crosses another one: [index, point]
function crossing(a, b, from = 0) {
  for (let i = from; i < a.length - 1; i++) for (let j = 0; j < b.length - 1; j++) {
    const [px, py] = a[i], rx = a[i + 1][0] - px, ry = a[i + 1][1] - py, [qx, qy] = b[j], sx = b[j + 1][0] - qx, sy = b[j + 1][1] - qy, c = rx * sy - ry * sx;
    const t = ((qx - px) * sy - (qy - py) * sx) / c, u = ((qx - px) * ry - (qy - py) * rx) / c; if (t >= 0 && t < 1 && u >= 0 && u < 1) return [i, [px + rx * t, py + ry * t]];
  }
}
// keeps only the part of a stroke that starts, or ends, exactly on the centre line of another
const startOn = (a, b) => { const [i, p] = crossing(a, b); return Object.assign([p, ...a.slice(i + 1)], { on: [1, 0] }); };
const endOn = (a, b, from) => { const [i, p] = crossing(a, b, from); return Object.assign([...a.slice(0, i + 1), p], { on: [a.on?.[0] || 0, 1] }); };

const S = (x, y, end) => [pen(x, y, 203, [24, -6], [196, -162], [53, 0], [182, 150], ...end)];
const A = (x, y) => { const l = pen(x, y, 279, [228, 4], [86, 154], [238, 5]); return [l, endOn(startOn(pen(x - 30, y - 74, -4, [220, 0]), l), l, 20)]; };
const F = (x, y) => { const l = pen(x, y, 269, [270, -1], [42, 87], [76, -1]); return [l, startOn(pen(x - 30, y - 148, -5, [106, -2]), l)]; };
const E = (x, y) => { const l = pen(x, y, 176, [42, 0], [42, -84], [192, -4], [110, -122], [32, -8]); return [l, startOn(pen(x - 130, y + 142, -6, [116, -2]), l)]; };
const I = (x, y) => [pen(x, y, 271, [258, 1])];
const P = (x, y) => { const l = pen(x, y, 269, [266, -1], [42, 88], [14, 0], [190, 166], [120, 6]), m = Math.round((266 + 42 + 24) / 3), stem = l.slice(0, m + 1); return [stem, Object.assign(endOn(l.slice(m), stem, 20), { goes: true })]; };
const CURL = [[18, 8]], RUN = [[24, -10], [18, 0]]; // how an S ends: with a short curl, or running on into the tube

// box: the part of the artboard each word fills. The letters in reading order.
export const WORDS = [
  { box: [205, 196, 712, 366], letters: [S(342, 257, CURL), A(401, 512), F(613, 531), E(850, 244)] },
  { box: [257, 550, 610, 356], letters: [S(394, 608, CURL), I(463, 858), P(545, 869), S(842, 608, RUN)] },
];

// ---- the shape. For every point of a grid around a letter: d = how far from the centre lines (1 = the outside of the glass), u = the way out from there times d,
// m = the way out as an angle times two (so both sides of a line agree) and along = px along the stroke. Runs once when the page opens, so it takes care to be quick.
// Strokes melt together like soap films do: the closer two of them are, the more both count. That is what makes the small fillets in the corners.
const FAR = RADIUS * 2.2, F2 = FAR * FAR, ease = (v) => { v = Math.min(1, Math.max(0, v)); return v * v * (3 - 2 * v); }; // FAR: how far away a stroke still counts

// one stroke on the grid: the way to its nearest point (x, y, squared d), where that is along the stroke (s), and m (a, b)
function trace(s, x0, y0, w, H, h) {
  const n = w * H, d = new Float32Array(n).fill(F2), [x, y, at, a, b] = Array.from({ length: 5 }, () => new Float32Array(n)), flat = new Uint8Array(n), last = s.length - 2, on = s.on || [0, 0]; let len = 0;
  const dir = s.map((_, i) => { const p = s[Math.max(0, i - 1)], q = s[Math.min(s.length - 1, i + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; }); // so the way out turns evenly, not in steps
  for (let i = 0; i <= last; i++) {
    const [ax, ay] = s[i], bx = s[i + 1][0] - ax, by = s[i + 1][1] - ay, l = Math.hypot(bx, by), tx = bx / l, ty = by / l, lo = i ? -8 : -FAR, hi = l + (i < last ? 8 : FAR); // only the strip beside this piece; at the ends all around
    const xa = Math.min(ax, ax + bx) - FAR - x0, xb = Math.max(ax, ax + bx) + FAR - x0, j1 = Math.min(H - 1, Math.ceil((Math.max(ay, ay + by) + FAR - y0) / h));
    for (let j = Math.max(0, Math.floor((Math.min(ay, ay + by) - FAR - y0) / h)); j <= j1; j++) {
      const py = y0 + j * h - ay; let c0 = xa, c1 = xb; if (Math.abs(tx) > 1e-3) { const p = (lo - py * ty) / tx + ax - x0, q = (hi - py * ty) / tx + ax - x0; c0 = Math.max(c0, Math.min(p, q)); c1 = Math.min(c1, Math.max(p, q)); }
      for (let k = Math.max(0, Math.ceil(c0 / h)), k1 = Math.min(w - 1, Math.floor(c1 / h)); k <= k1; k++) {
        const px = x0 + k * h - ax, t = px * tx + py * ty, over = t < 0 ? t : t > l ? t - l : 0, c = py * tx - px * ty, q = j * w + k;
        const end = (over < 0 && !i && on[0]) || (over > 0 && i === last && on[1]), v = end ? over * 4 : over, e = c * c + v * v; // a stroke that ends on another one has a flat end, or it would bulge out on the far side
        if (!end && (e >= d[q] || flat[q])) continue;
        const z = Math.min(1, Math.max(0, t / l)); d[q] = e; at[q] = len + z * l; if (end) flat[q] = 1;
        if ((over < 0 && !i) || (over > 0 && i === last)) { x[q] = tx * v - ty * c; y[q] = ty * v + tx * c; a[q] = (x[q] ** 2 - y[q] ** 2) / e; b[q] = (2 * x[q] * y[q]) / e; }
        else { const f = dir[i], g = dir[i + 1], fx = f[0] + (g[0] - f[0]) * z, fy = f[1] + (g[1] - f[1]) * z, r = fx * fx + fy * fy, m = (c < 0 ? -1 : 1) * Math.sqrt(e / r); x[q] = -fy * m; y[q] = fx * m; a[q] = (fy * fy - fx * fx) / r; b[q] = (-2 * fx * fy) / r; }
      }
    }
    len += l;
  }
  return { d, x, y, at, a, b, len, on };
}

export function bake(strokes, h, run = 0) {
  const goes = strokes[1]?.goes;
  if (run) { // the first stroke goes straight on for a while
    const l = [...strokes[0]], [x, y] = l.at(-1), a = Math.atan2(y - l.at(-2)[1], x - l.at(-2)[0]); run = Math.ceil(run / 3) * 3;
    for (let i = 3; i <= run; i += 3) l.push([x + Math.cos(a) * i, y + Math.sin(a) * i]); strokes = [l];
  }
  const all = strokes.flat(), pad = RADIUS * 1.6, lo = (k) => Math.min(...all.map((p) => p[k])) - pad, hi = (k) => Math.max(...all.map((p) => p[k])) + pad;
  const x0 = lo(0), y0 = lo(1), w = Math.ceil((hi(0) - x0) / h) + 1, H = Math.ceil((hi(1) - y0) / h) + 1, n = w * H, near = strokes.map((s) => trace(s, x0, y0, w, H, h)), [f, g] = near;
  const d = new Float32Array(n), u = new Float32Array(n * 2), m = new Float32Array(n * 2), along = new Float32Array(n);
  for (let q = 0; q < n; q++) {
    if (!g || f.d[q] >= F2 || g.d[q] >= F2) { const o = g && g.d[q] < f.d[q] ? g : f; d[q] = Math.sqrt(o.d[q]) / RADIUS; u[q * 2] = o.x[q] / RADIUS; u[q * 2 + 1] = o.y[q] / RADIUS; m[q * 2] = o.a[q]; m[q * 2 + 1] = o.b[q]; along[q] = o.at[q]; continue; }
    const part = goes ? ease((f.len - f.at[q] + g.at[q]) / RADIUS / 1.2 - 1) : 1; // the second half of a stroke that was cut in two only counts where it comes back to the first
    let sum = 1 / (F2 * F2), ux = 0, uy = 0, uw = 0, ma = 0, mb = 0, mw = 0, al = 0;
    for (const o of near) {
      const r2 = Math.max(1e-6, o.d[q]), less = (o === g ? r2 >= f.d[q] : r2 > g.d[q]) ? part : 1; sum += (1 / (r2 * r2) - 1 / (F2 * F2)) * less;
      const own = less * ease(Math.min(o.on[0] ? o.at[q] : 1e3, o.on[1] ? o.len - o.at[q] : 1e3) / RADIUS - 0.1); // inside the stroke it stands on, a bar leaves the shading to that one
      const k = own / (r2 * Math.sqrt(r2)), e = own / (r2 + RADIUS * RADIUS * 0.12) ** 2; uw += k; ux += o.x[q] * k; uy += o.y[q] * k; al += o.at[q] * k; mw += e; ma += o.a[q] * e; mb += o.b[q] * e;
    }
    d[q] = 1 / Math.sqrt(Math.sqrt(sum)) / RADIUS; u[q * 2] = ux / uw / RADIUS; u[q * 2 + 1] = uy / uw / RADIUS; along[q] = al / uw; m[q * 2] = ma / mw; m[q * 2 + 1] = mb / mw;
  }
  return { x0, y0, w, h: H, step: h, d, u, m, along, len: f.len - run };
}

// The outline of a letter as an SVG path, at `v` times the radius.
export function outline(strokes, v = 1) {
  const f = bake(strokes, 2), { w, h, d } = f, edge = new Map(), out = [], id = (i, j, up) => (j * w + i) * 2 + up;
  const mid = (i, j, up) => { const a = d[j * w + i], b = up ? d[(j + 1) * w + i] : d[j * w + i + 1], t = (v - a) / (b - a); return [f.x0 + (i + (up ? 0 : t)) * f.step, f.y0 + (j + (up ? t : 0)) * f.step]; };
  // walk the grid; in every cell the outline crosses, note where it comes in and where it leaves (inside on the left)
  for (let j = 0; j < h - 1; j++) for (let i = 0; i < w - 1; i++) {
    const c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([x, y]) => d[y * w + x] < v), e = [[i, j, 0], [i + 1, j, 1], [i, j + 1, 0], [i, j, 1]];
    for (let k = 0; k < 4; k++) if (c[k] && !c[(k + 1) & 3]) { let q = k; do q = (q + 3) & 3; while (c[q] === c[(q + 1) & 3]); edge.set(id(...e[k]), [id(...e[q]), mid(...e[k])]); }
  }
  while (edge.size) {
    const p = []; let k = edge.keys().next().value; while (edge.has(k)) { const [n, q] = edge.get(k); edge.delete(k); p.push(q); k = n; }
    // drop what a straight line between its neighbours would draw just as well
    const keep = (a, b) => { let far = 0.2, at = 0; const [ax, ay] = p[a], bx = p[b][0] - ax, by = p[b][1] - ay, l = Math.hypot(bx, by) || 1; for (let i = a + 1; i < b; i++) { const e = Math.abs((p[i][0] - ax) * by - (p[i][1] - ay) * bx) / l; if (e > far) { far = e; at = i; } } return at ? [...keep(a, at), ...keep(at, b)] : [p[a]]; };
    const c = p.length >> 1; let x = 0, y = 0; const num = (z) => (z < 0 ? '' : ' ') + String(z).replace(/^(-?)0\./, '$1.');
    out.push('M' + [...keep(0, c), ...keep(c, p.length - 1)].map((q, i) => { const dx = +(q[0] - x).toFixed(1), dy = +(q[1] - y).toFixed(1); x = +(x + dx).toFixed(1); y = +(y + dy).toFixed(1); return (i === 1 ? 'l' : '') + num(dx) + num(dy); }).join('') + 'z');
  }
  return out.join('');
}
