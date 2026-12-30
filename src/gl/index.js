import { Renderer, Camera, Program, Mesh, Transform, Texture, Geometry } from 'ogl';
import { S } from '../state.js';
import { DRINKS } from '../drinks.mjs';
import { layout, buildLine, rooms, along, SPAN } from './path.js';
import { penGeo, cupGeo, liquidGeo, iceGeo, discGeo, lathe, geo, box } from './shapes.js';
import * as G from './shaders.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const sm = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const COL = Object.fromEntries(Object.entries(DRINKS).map(([k, d]) => [k, { c: d.c.map(rgb), fizz: d.fizz }]));
const PINK = [1, 0.18, 0.49], RIM = [0.97, 0.94, 1];

export async function start(canvas) {
  const renderer = new Renderer({ canvas, alpha: true, antialias: true, premultipliedAlpha: true, dpr: 1, powerPreference: 'high-performance' });
  const gl = renderer.gl;
  if (!renderer.isWebgl2) throw new Error('WebGL2 needed');
  gl.clearColor(0, 0, 0, 0);
  const camera = new Camera(gl, { fov: 24, near: 50, far: 9000 }), scene = new Transform();
  let L, P, RM, W = 0, H = 0, dpr = 1, maxDpr = 1;

  // ---- programs -------------------------------------------------------------
  // Compiling is the slow part of start-up: each shader pair compiles once, in its own task, and is then shared.
  const pause = () => new Promise((r) => setTimeout(r, 0)), ready = new Map();
  const pairs = [[G.tubeV, G.tubeF], [G.tubeV, G.shadowF], [G.meshV, G.penF], [G.meshV, G.partF], [G.meshV, G.glassF], [G.meshV, G.iceF], [G.meshV, G.blobF]];
  // Let the driver compile in the background first; the real programs then come out of its cache.
  const par = gl.getExtension('KHR_parallel_shader_compile');
  if (par) {
    const warm = pairs.map(([v, f]) => { const p = gl.createProgram(), sh = [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].map(([t, src]) => { const h = gl.createShader(t); gl.shaderSource(h, src); gl.compileShader(h); gl.attachShader(p, h); return h; }); gl.linkProgram(p); return [p, sh]; });
    for (let i = 0; i < 150 && warm.some(([p]) => !gl.getProgramParameter(p, par.COMPLETION_STATUS_KHR)); i++) await new Promise((r) => setTimeout(r, 16));
    setTimeout(() => warm.forEach(([p, sh]) => { gl.deleteProgram(p); sh.forEach((h) => gl.deleteShader(h)); }), 3000);
  }
  for (const [v, f] of pairs) { ready.set(f, new Program(gl, { vertex: v, fragment: f, uniforms: {}, transparent: true })); await pause(); }
  const prog = (vertex, fragment, uniforms, o = {}) => { const p = Object.assign(Object.create(Program.prototype), ready.get(fragment), { uniforms, blendFunc: {}, blendEquation: {}, cullFace: o.cull === undefined ? gl.BACK : o.cull, depthWrite: o.dw !== false, depthTest: o.dt !== false }); p.setBlendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); return p; };
  const U = (v) => ({ value: v });
  const time = U(0), edge = U([-1e6, -1e6, -1e6, -1e6]), dark = U([0, 0, 0, 0]);
  const add = (geometry, program, order) => { const m = new Mesh(gl, { geometry, program, frustumCulled: false }); m.order = order; m.setParent(scene); return m; };

  // ---- tubes ----------------------------------------------------------------
  const RAD = 13;
  const tubeGeo = (n) => { const ij = new Float32Array(n * RAD * 2), ix = new Uint16Array((n - 1) * (RAD - 1) * 6); let a = 0, b = 0; for (let i = 0; i < n; i++) for (let j = 0; j < RAD; j++) { ij[a++] = i; ij[a++] = (j / (RAD - 1)) * Math.PI * 2; if (i < n - 1 && j < RAD - 1) { const k = i * RAD + j; ix[b++] = k; ix[b++] = k + RAD; ix[b++] = k + 1; ix[b++] = k + 1; ix[b++] = k + RAD; ix[b++] = k + RAD + 1; } } return new Geometry(gl, { ij: { size: 2, data: ij }, index: { data: ix } }); };
  class Tube {
    constructor(n, order, shadow) {
      this.data = new Float32Array(SPAN * 8);
      this.tex = new Texture(gl, { image: this.data, width: SPAN, height: 2, internalFormat: gl.RGBA32F, format: gl.RGBA, type: gl.FLOAT, minFilter: gl.NEAREST, magFilter: gl.NEAREST, generateMipmaps: false, flipY: false, wrapS: gl.CLAMP_TO_EDGE, wrapT: gl.CLAMP_TO_EDGE, unpackAlignment: 4 });
      this.geo = tubeGeo(n);
      const base = { tP: U(this.tex), uShift: U([0, 0]), uGrow: U(1) };
      this.u = { ...base, uCell: U(20), uFront: U(0), uSwap: U(1e6), uSoft: U(1.5), uTime: time, uFizzA: U(0.3), uFizzB: U(0.3), uA: U(COL.juice.c), uB: U(COL.juice.c), uEdge: edge, uDark: dark, uFade: U(1) };
      this.mesh = add(this.geo, prog(G.tubeV, G.tubeF, this.u), order);
      if (shadow) this.sh = add(this.geo, prog(G.tubeV, G.shadowF, { ...base, uShift: U([13, -17]), uGrow: U(1.04), uCol: U([0.012, 0.004, 0.03, 0.15]) }), 0);
    }
    range(n) { this.geo.setDrawRange(0, Math.max(0, n - 1) * (RAD - 1) * 6); this.mesh.visible = n > 1; if (this.sh) this.sh.visible = n > 1; this.tex.needsUpdate = true; }
  }
  const line = new Tube(SPAN, 40, true), roomA = new Tube(200, 41), roomB = new Tube(200, 41);

  // ---- pen ------------------------------------------------------------------
  const penG = penGeo(gl), pu = { uX: U(0), uGlow: U(0.4), uRing: U([...RIM]), uTime: time };
  const pen = add(penG, prog(G.meshV, G.penF, pu, { cull: false }), 30);
  const part = (g, col, order) => { const u = { uCol: U(col), uFade: U(0), uLit: U(0) }; const m = add(g, prog(G.meshV, G.partF, u), order); m.u = u; return m; };
  const chip = part(geo(gl, box(0.05, 0.05, 0.007, 0.0025, 0)), [0.10, 0.36, 0.30], 31);
  const pads = [-1, 1].flatMap((s) => [0, 1, 2].map((i) => { const m = part(geo(gl, box(0.0042, 0.0085, 0.0085, 0.001, 0)), [1, 0.72, 0.22], 42); m.at = [0.296 + i * 0.0155, s * 0.0155]; return m; }));
  const cell = part(lathe(gl, [[0, 0], [0.018, 0], [0.02, 0.002], [0.02, 0.12], [0.018, 0.122], [0, 0.122]], 32), [0.55, 0.48, 0.75], 31);
  // ring glow behind the pen
  const halo = add(discGeo(gl), prog(G.meshV, G.blobF, { uCol: U([0, 0, 0, 0]) }, { dw: false, dt: false }), 1); halo.visible = false;

  await pause();
  // ---- glasses --------------------------------------------------------------
  const cg = cupGeo(gl), lg = liquidGeo(gl), ig = iceGeo(gl), dg = discGeo(gl);
  const ICE = [[-0.09, 0.03, 0.08, 0.20, 0.5, 0.3, 0.2], [0.10, 0.015, 0.02, 0.19, 0.2, 0.9, -0.35], [-0.02, -0.12, -0.05, 0.19, 0.8, 0.2, 0.5], [0.06, -0.24, 0.07, 0.17, 0.3, 0.6, 0.9]];
  class Glass {
    constructor() {
      const u = { uC: U(COL.juice.c.map((c) => [...c])), uKind: U(0), uLevel: U(0), uTime: time, uFizz: U(0.3), uBack: U(0), uH: U(1), uFade: U(1), uSlosh: U([0, 0]), uMid: U([0, 0, 0]) };
      const v = (k, b) => ({ ...u, uKind: U(k), uBack: U(b) });
      this.u = u; this.root = new Transform();
      this.sh = add(dg, prog(G.meshV, G.blobF, { uCol: U([0.012, 0.004, 0.03, 0.17]) }, { dw: false }), 2);
      this.parts = [add(cg, prog(G.meshV, G.glassF, v(0, 1), { cull: gl.FRONT, dw: false }), 3), add(lg, prog(G.meshV, G.glassF, v(1, 1), { cull: gl.FRONT }), 4), add(lg, prog(G.meshV, G.glassF, v(1, 0), { dw: false }), 50), add(cg, prog(G.meshV, G.glassF, v(0, 0), { dw: false }), 51)];
      const iu = { uC: u.uC, uFade: u.uFade }; this.ice = ICE.map(() => add(ig, prog(G.meshV, G.iceF, iu), 5));
      this.rot = 0; this.vr = 0; this.sl = 0; this.vs = 0; this.fill = 0.72; this.lift = 0; this.vis = true;
    }
    show(v) { if (v === this.vis) return; this.vis = v; for (const m of [this.sh, ...this.parts, ...this.ice]) m.visible = v; }
    place(x, y, h, dt, t, target = 0) {
      const k = 1 / 120; for (let i = 0; i < Math.min(6, Math.ceil(dt * 120)); i++) { this.vr += ((target - this.rot) * 170 - this.vr * 9) * k; this.rot += this.vr * k; this.vs += (-this.vr * 26 - this.sl * 120 - this.vs * 2.6) * k; this.sl += this.vs * k; }
      const sl = clamp(this.sl, -0.32, 0.32), c = Math.cos(this.rot), s = Math.sin(this.rot), tilt = 0.10, y0 = y + this.lift * h;
      for (const m of this.parts) { m.position.set(x, y0, 0); m.scale.set(h); m.rotation.set(tilt, 0, this.rot); }
      const lv = this.fill * h, mx = x - s * lv, my = y0 + c * lv, z0 = Math.sin(tilt) * lv;
      this.u.uLevel.value = my; this.u.uH.value = h; this.u.uSlosh.value = [sl, 0]; this.u.uMid.value = [mx, my, z0];
      this.ice.forEach((m, i) => { const q = ICE[i], bob = Math.sin(t * 1.3 + i * 2) * 0.006, px = q[0] * h, d = Math.min(1, this.fill / 0.5); m.visible = this.vis && this.fill > 0.32; m.position.set(mx + px * d - (q[1] * h) * s * -1, my + (q[1] + bob) * h * d + px * sl, z0 + q[2] * h); m.scale.set(q[3] * h * (0.4 + 0.6 * d)); m.rotation.set(q[4] + sl, q[5] + t * 0.05, q[6] + this.rot * 0.7 + sl * 0.8); });
      this.sh.position.set(x + h * 0.06, y + h * 0.004, -h * 0.3); this.sh.scale.set(h * 0.36 * (1 - this.lift * 0.5), h * 0.045, 1);
    }
  }
  const trio = [new Glass(), new Glass(), new Glass()], final = new Glass(); final.fill = 0.12;
  const glasses = [...trio, final];
  scene.children.sort((a, b) => a.order - b.order);

  await pause();
  // ---- layout ---------------------------------------------------------------
  let ox, oy, vx, vy, cx, cy;
  function relayout() {
    L = layout(); W = L.W; H = L.H; P = buildLine(L); RM = rooms(L);
    ox = new Float32Array(P.n); oy = new Float32Array(P.n); vx = new Float32Array(P.n); vy = new Float32Array(P.n); cx = new Float32Array(P.n); cy = new Float32Array(P.n);
    line.u.uCell.value = L.r * 1.1; line.sh.program.uniforms.uShift.value = [L.r * 0.62, -L.r * 0.8]; roomA.u.uCell.value = roomB.u.uCell.value = L.in.len * 0.009;
    maxDpr = Math.min(devicePixelRatio || 1, L.mobile ? 2 : 1.75); dpr = Math.min(dpr || maxDpr, maxDpr); size();
    const D = H / 2 / Math.tan((12 * Math.PI) / 180); camera.perspective({ fov: 24, aspect: W / H, near: D * 0.35, far: D * 2.4 }); camera.position.set(W / 2, -H / 2, D);
  }
  function size() { renderer.dpr = dpr; renderer.setSize(W, H); canvas.style.width = ''; canvas.style.height = ''; }
  dpr = Math.min(devicePixelRatio || 1, 1.75); relayout();

  // ---- pointer: the line is elastic ----------------------------------------
  const ptr = { x: -999, y: -999, px: -999, py: -999, live: false, nx: 0, ny: 0 };
  let lastNote = -1, lastT = 0;
  addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; ptr.x = e.clientX; ptr.y = e.clientY; if (!ptr.live) { ptr.px = ptr.x; ptr.py = ptr.y; ptr.live = true; } }, { passive: true });
  addEventListener('pointerdown', (e) => { if (S.calm) return; poke(e.clientX, e.clientY, 0, e.pointerType === 'touch' ? 520 : 420, 70); }, { passive: true });
  document.addEventListener('pointerleave', () => { ptr.live = false; });
  let i0 = 0, i1 = 0;
  function poke(x, y, dx, dy, rad) { let hit = -1, best = 1e9; for (let i = i0; i < i1; i++) { const d = Math.hypot(cx[i] - x, cy[i] - y); if (d < rad) { const f = (1 - d / rad) ** 2 * (P.k[i] ? 0.6 : 1); vx[i] += dx * f; vy[i] += dy * f; if (d < best) { best = d; hit = i; } } } if (hit >= 0 && best < rad * 0.6) note(hit, Math.hypot(dx, dy)); }
  function note(i, v) { if (!S.sound) return; const n = P.note[i] >= 0 ? P.note[i] : 14 - Math.floor(clamp(cy[i] / H) * 12), t = performance.now(); if (n === lastNote && t - lastT < 180) return; lastNote = n; lastT = t; S.sound.pluck(n, clamp(v / 700, 0.25, 1), P.note[i] >= 0); }

  // ---- state ----------------------------------------------------------------
  let front = 0, intro = S.calm || scrollY > 80 ? 1e9 : 0, introT = 0, drink = S.drink, swap = -1, swapOn = false, peak = S.read, vpeak = 0, wob = [0, 0, 0, 0], told = false, cheer = 0, hop = [0, 0], spin = 0, fade = 0;
  // Every drink has its own quiet baseline: [slow, medium, fast, tilt]
  const BASE = { juice: [0.10, 0.045, 0.012, 0.05], cola: [0.05, 0.075, 0.02, -0.04], wine: [0.13, 0.02, 0.026, 0.10], beer: [0.03, 0.03, 0.045, 0.02], water: [0.008, 0.004, 0.002, 0] };
  const keyFront = (y) => { let a = P.letterN, b = P.n - 1; if (y >= P.key[b]) return P.total; while (b - a > 1) { const m = (a + b) >> 1; if (P.key[m] <= y) a = m; else b = m; } return mix(P.s[a], P.s[b], clamp((y - P.key[a]) / Math.max(1e-3, P.key[b] - P.key[a]))); };
  const at = (s) => { let a = 0, b = P.n - 1; while (b - a > 1) { const m = (a + b) >> 1; if (P.s[m] <= s) a = m; else b = m; } return a; };

  function setPen(p, x, glow, ring, roll) {
    pen.visible = p.y > -p.len * 1.2 && p.y < H + p.len * 1.2; const a = ((p.a - 90) * Math.PI) / 180;
    pen.position.set(p.x, -p.y, p.z || 0); pen.scale.set(p.len); pen.rotation.order = 'ZXY'; pen.rotation.set(p.tx || 0, roll, a);
    pu.uX.value = x; pu.uGlow.value = glow; for (let i = 0; i < 3; i++) pu.uRing.value[i] = mix(RIM[i], PINK[i], ring);
    pen.program.depthWrite = x < 0.02; pen.order = x > 0.02 ? 60 : 30;
  }
  let order = 30;

  function frame(now, dt) {
    const y = scrollY, t = (time.value = S.calm ? 1 : now / 1000);
    const sh = L.pins.map((p) => clamp(y - p.top, 0, p.len)), pr = L.pins.map((p, i) => sh[i] / p.len);

    // drink front
    const goal = keyFront(y);
    if (intro < 1e8) { introT += dt; const k = clamp((introT - 0.25) / 2.7); intro = (k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2) * (P.letters + (goal - P.letters)); if (k >= 1 || y > H * 0.6) intro = 1e9; front = Math.min(goal, intro); }
    else front += (goal - front) * (S.calm ? 1 : 1 - Math.exp(-dt * 7));

    // positions, spring physics for whatever is on screen
    i0 = P.n; i1 = 0;
    for (let i = 0; i < P.n; i++) { const v = P.y[i] - y + P.w0[i] * sh[0] + P.w1[i] * sh[1]; cy[i] = v; cx[i] = P.x[i]; if (v > -160 && v < H + 160) { if (i < i0) i0 = i; i1 = i + 1; } }
    if (i1 - i0 > SPAN) i1 = i0 + SPAN;
    if (!S.calm) {
      const steps = Math.min(4, Math.max(1, Math.round(dt * 120))), h = 1 / 120;
      if (ptr.live && (ptr.x !== ptr.px || ptr.y !== ptr.py)) { const dx = ptr.x - ptr.px, dy = ptr.y - ptr.py, n = Math.min(8, Math.ceil(Math.hypot(dx, dy) / 24)), sp = Math.min(1, Math.hypot(dx, dy) / 6); for (let k = 1; k <= n; k++) poke(ptr.px + (dx * k) / n, ptr.py + (dy * k) / n, (clamp(dx, -60, 60) * 26 * sp) / n, (clamp(dy, -60, 60) * 26 * sp) / n, 66); }
      ptr.px = ptr.x; ptr.py = ptr.y;
      for (let q = 0; q < steps; q++) { // velocities first, then positions: updating both in one pass blows up
        for (let i = Math.max(i0, 1); i < i1 - 1; i++) {
          if (P.r[i] < 0) continue; const a = P.r[i - 1] < 0 ? i : i - 1, b = P.r[i + 1] < 0 ? i : i + 1, K = P.k[i] ? 330 : 70, D = P.k[i] ? 5.5 : 3.2;
          vx[i] += ((ox[a] + ox[b] - 2 * ox[i]) * 7600 - ox[i] * K - vx[i] * D) * h; vy[i] += ((oy[a] + oy[b] - 2 * oy[i]) * 7600 - oy[i] * K - vy[i] * D) * h;
        }
        for (let i = Math.max(i0, 1); i < i1 - 1; i++) { ox[i] = clamp(ox[i] + vx[i] * h, -90, 90); oy[i] = clamp(oy[i] + vy[i] * h, -90, 90); }
      }
      vpeak += ((S.read - peak) * 120 - vpeak * 11) * Math.min(dt, 0.03); peak += vpeak * Math.min(dt, 0.03);
    } else peak = S.read;
    const bs = BASE[S.drink], kb = S.calm ? 1 : 1 - Math.exp(-dt * 5); for (let i = 0; i < 4; i++) wob[i] += (bs[i] - wob[i]) * kb;

    // the reading: part of the line becomes a graph
    const gh = L.graph.h, d = line.data, sl = L.mobile ? 1.7 : 1;
    for (let i = i0, k = 0; i < i1; i++, k++) {
      const g = P.g[i]; let e = 0;
      if (g >= 5 && g <= 6 && P.w1[i] < 0.01) { const u = g - 5, w = sm(0, 0.12, u) * (1 - sm(0.88, 1, u)); e = -gh * w * (wob[0] * (0.5 + 0.5 * Math.sin(u * 9 + 1)) + wob[1] * Math.sin((u * 23) / sl) + wob[2] * Math.sin((u * 71) / sl + t * 0.6) + wob[3] * u); e -= gh * 0.56 * peak * Math.exp(-(((u - 0.62) / ((u < 0.62 ? 0.052 : 0.07) * sl)) ** 2)); }
      cx[i] += ox[i]; cy[i] += oy[i] + e;
      const o = k * 4; d[o] = cx[i]; d[o + 1] = -cy[i]; d[o + 2] = P.z[i]; d[o + 3] = P.r[i]; d[SPAN * 4 + o] = P.s[i];
    }
    line.range(i1 - i0); line.u.uFront.value = front;

    // a new drink pushes the old one out
    if (S.drink !== drink) { line.u.uB.value = COL[drink].c; line.u.uFizzB.value = COL[drink].fizz; drink = S.drink; line.u.uA.value = COL[drink].c; line.u.uFizzA.value = COL[drink].fizz; swap = P.s[Math.min(i0, P.n - 1)] - 20; swapOn = true; }
    if (swapOn) { swap += dt * Math.max(2600, (P.s[Math.max(i1 - 1, 0)] - P.s[i0]) * 0.95); if (S.calm || swap > P.s[Math.max(i1 - 1, 0)] + 200) swapOn = false; }
    line.u.uSwap.value = swapOn ? swap : 1e6;

    // section colours behind the glass
    const E = edge.value, K = dark.value; let n = 0; for (const [top, dk] of L.dark) { if (top - y > H || n > 3) break; E[Math.min(n, 3)] = -(top - y); K[Math.min(n, 3)] = dk; const nx = L.dark[L.dark.findIndex((q) => q[0] === top) + 1]; if (nx && nx[0] - y < -50) continue; n++; } for (; n < 4; n++) E[n] = -1e6;

    // ---- pen choreography
    ptr.nx += ((ptr.live ? ptr.x / W - 0.5 : 0) - ptr.nx) * Math.min(1, dt * 4); ptr.ny += ((ptr.live ? ptr.y / H - 0.5 : 0) - ptr.ny) * Math.min(1, dt * 4);
    const fl = S.calm ? 0 : Math.sin(t * 1.1) * 7, hero = L.sec.top, mb = L.mobile, len0 = mb ? Math.min(H * 0.44, W * 0.86) : Math.min(H * 0.74, W * 0.42);
    const rest = { x: W * 0.685 + ptr.nx * 24, y: Math.min(hero.h * 0.735, L.pick - 46) - y + fl + ptr.ny * 18, a: 25 + ptr.nx * 8, len: W * 0.33, z: 60 };
    if (mb) { rest.x = W * 0.70; rest.y = L.words[1].b - y + H * 0.035 + fl; rest.a = 62; rest.len = Math.min(H * 0.40, W * 0.72); }
    if (mb && L.port && W > 620) { const top = L.words[1].b; rest.x = W * 0.12 + ptr.nx * 24; rest.y = top + (hero.b - top) * 0.36 - y + fl; rest.a = 17; rest.len = W * 0.8; }
    const big = { ...L.pen, z: 0 }, ins = { ...L.in, z: 0 }, G5 = L.graph, gT = L.pins[1].top + L.pins[1].len;
    let p, x = 0, ring = 0.0, glow = 0.35, roll = 0.5 + ptr.nx * 1.2;
    const lerpP = (a, b, k) => ({ x: mix(a.x, b.x, k), y: mix(a.y, b.y, k), a: mix(a.a, b.a, k), len: mix(a.len, b.len, k), z: mix(a.z || 0, b.z || 0, k) });
    const p0 = L.pins[0].top, p1 = L.pins[1].top;
    if (intro < 1e8) {
      // writing the logo
      const i = at(Math.min(front, P.letters)); const k = sm(P.letters * 0.985, P.letters + (goal - P.letters) * 0.85, front), f = 1 - Math.exp(-dt * 26);
      if (!hop[0]) hop = [cx[i], cy[i]]; hop[0] += (cx[i] - hop[0]) * f; hop[1] += (cy[i] - hop[1]) * f;
      p = lerpP({ x: hop[0], y: hop[1], a: 57 + Math.sin(front * 0.012) * 7, len: len0 * 0.92, z: 46 }, rest, k); ring = 1 - k; glow = 1.4; roll += Math.sin(front * 0.006) * 0.5;
    } else if (y < p0 + L.pins[0].len + H * 0.2) {
      const k = sm(p0 - H * 0.95, p0 + 2, y), off = sm(H * 0.15, H * 0.9, y);
      const away = { x: W * 1.25, y: -H * 0.25, a: 80, len: big.len * 0.9, z: 60 };
      const entry = { ...big, x: big.x + W * 0.5, y: big.y - H * 1.15, a: big.a + 26 };
      p = y < p0 - H * 0.95 ? lerpP(rest, away, off * off) : lerpP(entry, big, k);
      if (y >= p0) { const q = pr[0]; roll = 0.4 + q * 5.2; ring = sm(0.42, 0.55, q); glow = mix(0.35, 1.7, ring); }
      if (y > p0 + L.pins[0].len) { p = big; }
      const go = sm(p0 + L.pins[0].len - H * 0.12, p1 + H * 0.02, y); if (go > 0) { p = lerpP(big, ins, go); x = sm(0.35, 0.95, go); roll = mix(5.6, Math.PI * 2, go); }
    } else if (y < gT + H * 0.25) {
      const go = sm(p0 + L.pins[0].len - H * 0.12, p1 + H * 0.02, y); p = lerpP(big, ins, go); x = sm(0.35, 0.95, go); roll = mix(5.6, Math.PI * 2, go); ring = 1; glow = 1.4;
      const out = sm(gT - H * 0.02, gT + H * 0.7, y); p.y -= Math.max(0, y - gT); void out;
    } else if (y < G5.b + 40) {
      const i = at(clamp(front, 0, P.total)), inG = P.g[i] >= 5 && P.g[i] <= 6 && P.w1[i] < 0.01, len = mb ? H * 0.27 : Math.min(H * 0.6, 520);
      const end = sm(5.86, 5.985, P.g[i]) * (inG ? 1 : 0), g = inG ? 0 : 1; void g;
      p = inG ? { x: cx[i], y: cy[i] - 2, a: 58 + Math.sin(front * 0.01) * 4, len, z: 40 } : front > P.fork + 300 && P.g[i] < 5 && cy[i] > G5.y - y + G5.h ? { x: W * 1.3, y: G5.cy - y, a: 58, len, z: 40 } : { x: -len, y: G5.y - y + G5.h * 0.6, a: 58, len, z: 40 };
      if (end > 0) p.x += end * W * 0.3; ring = 1; glow = 1.5; roll = 0.6;
    } else {
      const h = L.lastH, gx = L.lastX, gb = L.lastB - y; p = { x: gx + h * 0.10, y: gb - h * 0.12, a: 103, len: h * 1.42, z: h * 0.08 }; ring = sm(0.5, 1, S.joined ? cheer : 0.6 + 0.4 * Math.sin(t * 2)); glow = 1.2; roll = 0.5 + ptr.nx * 1.3;
    }
    setPen(p, x, glow, ring, roll);
    if (pen.order !== order) { order = pen.order; scene.children.sort((a, b) => a.order - b.order); }

    // ---- inside the pen
    const inside = x > 0.3, q1 = pr[1];
    for (const m of [chip, cell, ...pads]) { m.visible = inside; } roomA.mesh.visible = roomB.mesh.visible = inside;
    if (inside) {
      const f = sm(0.3, 0.9, x), rot = ((p.a - 90) * Math.PI) / 180;
      const put = (m, u, v, z = 0) => { const q = along(p, u, v, z); m.position.set(q[0], -q[1], q[2]); m.scale.set(p.len); m.rotation.set(0, 0, rot); m.u.uFade.value = f; };
      put(chip, 0.352, 0, -0.012); put(cell, 0.432, 0, -0.002);
      const beat = q1 > 0.70 ? 0.5 + 0.5 * Math.sin(t * 7) : 0;
      pads.forEach((m, i) => { put(m, m.at[0], m.at[1], 0.012); m.u.uLit.value = beat * (((t * 3 + i) | 0) % 3 === 0 ? 0.9 : 0.25); });
      const c = COL[drink], fA = clamp((q1 - 0.17) / 0.13), fB = clamp((q1 - 0.17) / 0.13), tr = [sm(0.33, 0.48, q1), sm(0.52, 0.66, q1)];
      [roomA, roomB].forEach((T, k) => {
        const R = RM[k], D = T.data, top = R.at(-1)[3];
        R.forEach(([u, v, r], i) => { const q = along(p, u, v), o = i * 4; D[o] = q[0]; D[o + 1] = -q[1]; D[o + 2] = 0; D[o + 3] = r * p.len; D[SPAN * 4 + o] = R[i][3]; });
        T.range(R.length); T.u.uFade.value = f; T.u.uFront.value = -10 + (top * 1.02 + 10) * (k ? fB : fA);
        // A = after the room has done its work, spreading back from the electrodes
        T.u.uB.value = c.c; T.u.uFizzB.value = Math.max(0.55, c.fizz); T.u.uA.value = c.c; T.u.uSoft.value = top * 0.09;
        T.u.uA.value = k ? [[0.10, 0.55, 0.62], [0.36, 0.90, 0.86], [0.86, 1, 0.97]] : [[0.36, 0.10, 0.80], [0.62, 0.36, 1], [0.90, 0.80, 1]]; T.u.uFizzA.value = k ? 0 : 0.2;
        T.u.uSwap.value = mix(-top * 0.2, top * 1.2, tr[k]);
      });
    }

    // ---- glasses
    const mv = S.calm ? 1 : 1 - Math.exp(-dt * 4);
    for (const g of glasses) for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) g.u.uC.value[i][j] += (COL[drink].c[i][j] - g.u.uC.value[i][j]) * mv;
    const gs = L.sec.guess, vis = gs.y - y < H && gs.b - y > 0;
    if (S.guess >= 0 && !told) { told = true; trio.forEach((g, i) => { g.vr += (i - S.guess || 0.6) * 2.2; }); S.sound?.clink(); }
    trio.forEach((g, i) => { const q = L.glasses[i]; g.show(vis); if (!vis) return; const h = Math.min((q.base - q.top) * 0.93, q.w * 1.34, 400); g.u.uFizz.value = COL[drink].fizz; g.lift += ((S.hover === i && !told ? 0.05 : 0) - g.lift) * mv * 1.6; g.place(q.cx, -(q.base - y), h, dt, t + i * 3, S.hover === i && !told ? (i - 1 || 0.6) * -0.09 : 0); });
    const js = L.sec.join, v2 = js.y - y < H; final.show(v2);
    if (v2) { const want = S.joined ? 0.86 : 0.12 + 0.52 * sm(L.end - H * 0.45, L.end - 10, y); if (S.joined && cheer === 0) { final.vr += 3.4; S.sound?.clink(); } if (S.joined) cheer = Math.min(1, cheer + dt); final.fill += (want - final.fill) * (S.calm ? 1 : 1 - Math.exp(-dt * 2.2)); final.u.uFizz.value = COL[drink].fizz; final.place(L.lastX, -(L.lastB - y), L.lastH, dt, t); }

    if (fade < 1) { fade = 1; document.documentElement.classList.add('gl'); }
    renderer.render({ scene, camera, sort: false, frustumCull: false });
  }

  // ---- loop, with resolution that follows the frame rate --------------------
  let last = 0, slow = 0, fast = 0, raf = 0, dirty = 0, lost = false;
  const loop = (now) => {
    raf = requestAnimationFrame(loop); const ms = now - last; last = now; if (lost) return;
    if (dirty && now > dirty) { dirty = 0; relayout(); }
    if (S.calm && !frame.dirty && scrollY === frame.y && !loop.force) return; frame.y = scrollY; loop.force = false;
    if (ms > 21 && ms < 120) slow++; else fast++;
    if (slow + fast > 50) { if (slow > 26 && dpr > 0.8) { dpr = Math.max(0.8, dpr * 0.84); size(); } else if (slow < 2 && dpr < maxDpr) { fast = 0; if (++loop.good > 5) { loop.good = 0; dpr = Math.min(maxDpr, dpr * 1.1); size(); } } slow = fast = 0; }
    frame(now, Math.min(0.05, ms / 1000 || 0.016));
  }; loop.good = 0;
  raf = requestAnimationFrame((n) => { last = n; loop(n); });
  document.addEventListener('visibilitychange', () => { cancelAnimationFrame(raf); if (!document.hidden) raf = requestAnimationFrame((n) => { last = n; loop(n); }); });
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; document.documentElement.classList.remove('gl'); document.documentElement.classList.add('nogl'); });
  let lw = innerWidth, lh = document.body.scrollHeight;
  new ResizeObserver(() => { const h = document.body.scrollHeight; if (innerWidth === lw && Math.abs(h - lh) < 2) return; lw = innerWidth; lh = h; dirty = performance.now() + 60; }).observe(document.body);
  addEventListener('resize', () => { if (innerWidth !== lw || !L.mobile) dirty = performance.now() + 60; });
  return { redraw() { loop.force = true; }, relayout() { dirty = performance.now(); }, get info() { return { dpr, front, n: P.n, i0, i1, total: P.total, L, P }; } };
}
