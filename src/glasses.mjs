// The five drinking glasses (assets/glass-*.webp) as SVG: one tumbler, one table of drinks. The webp files are these drawings at 884 x 1280, with alpha.
// top: the face of the drink, light to deep: the drink from its surface down. Juice has the colours of the drink in the tube (JUICE in gl/glass.js).
// foam: its light and its shaded colour, instead of a top.
export const DRINKS = {
  juice: { top: '#ffcb5c', light: '#ffa92f', body: '#ff8a1e', deep: '#ff6d12', ice: true },
  cola: { top: '#a8522a', light: '#8a3d1e', body: '#6b2a15', deep: '#4c1a0f', ice: true },
  beer: { light: '#ffcf3f', body: '#ffbc1f', deep: '#f7a10c', foam: ['#fffaf0', '#ffe9bd'] },
  water: { top: '#d8f2ff', light: '#a9e0ff', body: '#86cffb', deep: '#64b8f3', ice: true },
  wine: { top: '#e0355f', light: '#c41d4c', body: '#a5123f', deep: '#820b33' },
};

const W = 442, H = 640, CX = 209.5, INK = '#1f0d4d', WALL = '#5a3fb8', CLEAR = '#f1ebff'; // CX: left of the middle, to leave room for the shadow
const n = (v) => +v.toFixed(1), pt = (p) => p.map(n).join(' ');
const wall = (y) => 204 - (y - 34) * 0.0625; // half the glass at height y: it narrows a little towards the base
const mix = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
// a tumbler from height y down to b, `t` inside the outer wall; its lid and its floor are ellipses
const cup = (y, ry, b, rb, t = 0) => {
  const w = wall(y) - t, c = b - rb, v = wall(c) - t, k = 0.62, s = 0.0625 * rb * k;
  return `M${n(CX - w)} ${y}L${n(CX - v)} ${c}C${pt([CX - v + s, c + rb * k])} ${pt([CX - v * k, b])} ${CX} ${b}S${pt([CX + v - s, c + rb * k])} ${pt([CX + v, c])}L${n(CX + w)} ${y}A${n(w)} ${ry} 0 0 0 ${n(CX - w)} ${y}Z`;
};
// a strip of light that leans with the wall: from height a to b, `x` of the way out from the middle
const strip = (x, a, b, w, o) => `<path d="M${pt([CX + x * wall(a), a])}L${pt([CX + x * wall(b), b])}" stroke="#fff" stroke-opacity="${o}" stroke-width="${w}" stroke-linecap="round"/>`;

// ---- ice: real cubes, turned in space and cut where they meet the drink
const LEVEL = 192, TILT = 0.13; // the drink's surface, and how far from above we look at it
const see = ([x, y, z]) => [CX + x, LEVEL - y * Math.sqrt(1 - TILT * TILT) + z * TILT];
const hull = (p) => { // the outline around a set of points
  const s = [...p].sort((a, b) => a[0] - b[0] || a[1] - b[1]), half = (q) => q.reduce((o, c) => { while (o.length > 1 && (o.at(-1)[0] - o.at(-2)[0]) * (c[1] - o.at(-2)[1]) <= (o.at(-1)[1] - o.at(-2)[1]) * (c[0] - o.at(-2)[0])) o.pop(); return [...o, c]; }, []);
  return [...half(s).slice(0, -1), ...half(s.reverse()).slice(0, -1)];
};
const round = (p, r) => p.map((c, i) => { // a polygon with soft corners
  const to = (q) => { const l = Math.hypot(q[0] - c[0], q[1] - c[1]), f = Math.min(r / l, 0.5); return pt([c[0] + (q[0] - c[0]) * f, c[1] + (q[1] - c[1]) * f]); };
  return `${i ? 'L' : 'M'}${to(p.at(i - 1))}Q${pt(c)} ${to(p[(i + 1) % p.length])}`;
}).join('') + 'Z';
const shrink = (p, d) => { const m = [0, 1].map((k) => p.reduce((s, c) => s + c[k], 0) / p.length); return p.map((c) => { const l = Math.hypot(c[0] - m[0], c[1] - m[1]); return c.map((v, k) => v + ((m[k] - v) * d) / l); }); };
function cube(id, at, size, [yaw, pitch, roll], d) {
  const turn = ([x, y, z]) => { const c = Math.cos, s = Math.sin; [x, y] = [x * c(roll) - y * s(roll), x * s(roll) + y * c(roll)]; [y, z] = [y * c(pitch) - z * s(pitch), y * s(pitch) + z * c(pitch)]; return [x * c(yaw) + z * s(yaw), y, z * c(yaw) - x * s(yaw)]; };
  const put = (p) => turn(p).map((v, i) => (v * size) / 2 + at[i]), v = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => put([i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1]));
  const dry = v.filter((p) => p[1] >= 0), wet = v.filter((p) => p[1] < 0), cut = [];
  for (const i of [0, 1, 2, 3, 4, 5, 6, 7]) for (const b of [1, 2, 4]) if (!(i & b) && v[i][1] * v[i | b][1] < 0) { const [p, q] = [v[i], v[i | b]], t = p[1] / (p[1] - q[1]); cut.push(p.map((c, k) => c + (q[k] - c) * t)); }
  // the three sides we can see, brightest on top
  const sides = [0, 1, 2].flatMap((a) => [-1, 1].map((d) => { const e = [0, 0, 0]; e[a] = d; return { a, d, m: turn(e) }; })).filter(({ m }) => m[1] * TILT + m[2] * Math.sqrt(1 - TILT * TILT) > 0.02).map(({ a, d: way, m }) => {
    const [b, c] = [(a + 1) % 3, (a + 2) % 3], q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => { const e = [0, 0, 0]; e[a] = way; e[b] = i; e[c] = j; return see(put(e)); });
    return { q, lit: m[1] > 0.55 ? 0 : m[0] < 0 ? 1 : 2 };
  });
  const body = (edge, fill) => `<path d="${round(hull(v.map(see)), 13)}" fill="${edge}"/>` + sides.map(({ q, lit }) => `<path d="${round(shrink(q, 5), 9)}" fill="${fill[lit]}"/>`).join('');
  const part = (k, p, s) => `<clipPath id="${id}${k}"><path d="M${hull(p.map(see)).map(pt).join('L')}Z"/></clipPath><g clip-path="url(#${id}${k})">${s}</g>`;
  return { wet: part('w', [...wet, ...cut], body(mix(d.light, d.top, 0.5), [d.top, mix(d.light, d.top, 0.7), mix(d.light, d.top, 0.3)])), dry: part('d', [...dry, ...cut], body('#fff', ['#f4f5ff', '#d5dcff', '#bcc6fa'])) };
}

// a head of foam: a soft dome that hangs a little way down into the drink
const foam = () => {
  const a = LEVEL - 14, b = LEVEL + 26, w = wall(a) - 17, v = wall(b) - 17;
  return `<path d="M${n(CX - w)} ${a}C${n(CX - w)} ${a - 36} ${n(CX - w * 0.62)} ${a - 42} ${CX} ${a - 42}S${n(CX + w)} ${a - 36} ${n(CX + w)} ${a}L${n(CX + v)} ${b}A${n(v)} 22 0 0 1 ${n(CX - v)} ${b}Z" fill="url(#f)"/>`;
};

export function glass(name) {
  const d = DRINKS[name], rs = wall(LEVEL) - 17, ry = 22, drink = cup(LEVEL, ry, 588, 36, 17), out = cup(34, 32, 638, 42);
  const ice = d.ice ? [cube('b', [58, 10, -20], 100, [-0.5, 0.42, -0.2], d), cube('a', [-46, 12, 20], 112, [0.62, 0.5, 0.22], d)] : [];
  const fade = (id, stops, way = 'x2="0" y2="1"') => `<linearGradient id="${id}" ${way}>${stops.map(([at, c, o = 1]) => `<stop offset="${at}" stop-color="${c}" stop-opacity="${o}"/>`).join('')}</linearGradient>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" fill="none">
<defs>
${fade('d', [[0, d.light], [0.45, d.body], [1, d.deep]])}
${fade('e', [[0, d.deep, 0.8], [0.07, d.deep, 0.32], [0.2, d.deep, 0], [0.8, d.deep, 0], [0.93, d.deep, 0.32], [1, d.deep, 0.8]], '')}
${fade('g', [[0, WALL, 0.38], [0.03, WALL, 0.22], [0.09, CLEAR, 0.38], [0.91, CLEAR, 0.38], [0.97, WALL, 0.22], [1, WALL, 0.38]], '')}
${fade('b', [[0, WALL, 0], [1, WALL, 0.42]], 'gradientUnits="userSpaceOnUse" x1="0" y1="560" x2="0" y2="638"')}
${d.foam ? fade('f', [[0, d.foam[0]], [0.5, d.foam[0]], [1, d.foam[1]]]) : ''}
<clipPath id="o"><path d="M0 0H${W}V${H}H0Z${out}" clip-rule="evenodd"/></clipPath>
</defs>
<ellipse cx="234" cy="602" rx="182" ry="31" fill="${INK}" fill-opacity=".15" clip-path="url(#o)"/>
<path d="${out}" fill="url(#g)"/><path d="${cup(560, 0, 638, 42)}" fill="url(#b)"/>
<path d="M${n(CX - 128)} 607Q${CX} 635 ${n(CX + 128)} 607" stroke="#fff" stroke-opacity=".5" stroke-width="5" stroke-linecap="round"/>
<path d="${drink}" fill="url(#d)"/><path d="${drink}" fill="url(#e)"/>
<!-- the ice twice: solid, so nothing behind the glass shows through it, then a little see-through over the drink -->
<g id="i">${ice.map((c) => c.dry).join('')}</g>
${d.foam ? foam() : `<ellipse cx="${CX}" cy="${LEVEL}" rx="${n(rs)}" ry="${ry}" fill="${d.top}"/>`}
<g opacity=".55">${ice.map((c) => c.wet).join('')}</g>${ice.length ? '<use href="#i" opacity=".88"/>' : ''}
<ellipse cx="${CX}" cy="34" rx="199" ry="27.5" stroke="#fff" stroke-opacity=".7" stroke-width="7"/>
${strip(-0.77, 112, 430, 17, 0.85)}${strip(0.79, 250, 500, 7, 0.45)}
<path d="${out}" stroke="${INK}" stroke-opacity=".5" stroke-width="2.5"/>
</svg>`;
}
