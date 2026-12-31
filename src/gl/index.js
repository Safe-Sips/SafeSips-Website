// One glass tube that runs through the whole page. A pen writes the logo with it once and leaves; after that the drink follows the scroll.
//
// The canvas is part of the page (not fixed) and a bit taller than the screen, so the browser scrolls it together with the content
// and the tube never drifts away from what it is wrapped around.
import { Renderer, Camera, Program, Mesh, Transform, Texture, Geometry } from 'ogl';
import { layout, buildLine, SPAN } from './path.js';
import { penGeo } from './shapes.js';
import * as G from './shaders.js';

const WRITE = 1.15, LEAVE = 0.5; // seconds
const OVER = 0.25; // extra canvas above and below the screen, in screen heights
const RAD = 13, JUICE = [[0.91, 0.22, 0.05], [1, 0.48, 0.1], [1, 0.76, 0.29]]; // deep, body, light
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, ease = (t) => t * t * (3 - 2 * t);

export async function start(canvas, calm, reached = () => {}) {
  const renderer = new Renderer({ canvas, alpha: true, antialias: true, premultipliedAlpha: true, dpr: 1, powerPreference: 'high-performance' });
  const gl = renderer.gl; if (!renderer.isWebgl2) throw new Error('WebGL2 needed');
  gl.clearColor(0, 0, 0, 0);
  const camera = new Camera(gl, { fov: 24, near: 50, far: 9000 }), scene = new Transform(), U = (value) => ({ value });
  const pause = () => new Promise((r) => setTimeout(r, 0)); // one shader per task keeps the page responsive
  // Let the driver compile in the background first; the real programs then come out of its cache.
  const par = gl.getExtension('KHR_parallel_shader_compile');
  if (par) {
    const warm = [[G.tubeV, G.shadowF], [G.meshV, G.penF], [G.tubeV, G.tubeF]].map(([v, f]) => { const p = gl.createProgram(); for (const [t, src] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, src); gl.compileShader(h); gl.attachShader(p, h); } gl.linkProgram(p); return p; });
    for (let i = 0; i < 150 && warm.some((p) => !gl.getProgramParameter(p, par.COMPLETION_STATUS_KHR)); i++) await new Promise((r) => setTimeout(r, 16));
    warm.forEach((p) => gl.deleteProgram(p));
  }
  const add = (geometry, fragment, vertex, uniforms) => { const program = new Program(gl, { vertex, fragment, uniforms, transparent: true }); program.setBlendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); const m = new Mesh(gl, { geometry, program, frustumCulled: false }); m.setParent(scene); return m; };

  // ---- tube: a grid whose rings are placed by the vertex shader from a texture
  const data = new Float32Array(SPAN * 8), tex = new Texture(gl, { image: data, width: SPAN, height: 2, internalFormat: gl.RGBA32F, format: gl.RGBA, type: gl.FLOAT, minFilter: gl.NEAREST, magFilter: gl.NEAREST, generateMipmaps: false, flipY: false, wrapS: gl.CLAMP_TO_EDGE, wrapT: gl.CLAMP_TO_EDGE, unpackAlignment: 4 });
  const ij = new Float32Array(SPAN * RAD * 2), ix = new Uint16Array((SPAN - 1) * (RAD - 1) * 6);
  for (let i = 0, a = 0, b = 0; i < SPAN; i++) for (let j = 0; j < RAD; j++) { ij[a++] = i; ij[a++] = (j / (RAD - 1)) * Math.PI * 2; if (i < SPAN - 1 && j < RAD - 1) { const k = i * RAD + j; for (const v of [k, k + RAD, k + 1, k + 1, k + RAD, k + RAD + 1]) ix[b++] = v; } }
  const grid = new Geometry(gl, { ij: { size: 2, data: ij }, index: { data: ix } });
  const su = { tP: U(tex), uShift: U([0, 0]), uGrow: U(1.04), uCol: U([0.012, 0.004, 0.03, 0.15]) }, shadow = add(grid, G.shadowF, G.tubeV, su); await pause();
  const pen = add(penGeo(gl), G.penF, G.meshV, {}); pen.program.cullFace = null; pen.rotation.order = 'ZXY'; await pause();
  const tu = { tP: U(tex), uShift: U([0, 0]), uGrow: U(1), uCell: U(20), uFront: U(0), uTime: U(0), uFizz: U(0.35), uC: U(JUICE), uDark: U([0, 0]) }, tube = add(grid, G.tubeF, G.tubeV, tu);

  // ---- layout
  let L, P, W, H, V, ox, oy, vx, vy, penLen, dpr = 1, cap = 1;
  const size = () => { renderer.dpr = dpr; renderer.setSize(W, V); canvas.style.width = '100%'; canvas.style.height = V + 'px'; };
  function relayout() {
    L = layout(); P = buildLine(L); W = L.W; H = L.H; V = Math.min(Math.round(H * (1 + 2 * OVER)), L.doc);
    ox = new Float32Array(P.n); oy = new Float32Array(P.n); vx = new Float32Array(P.n); vy = new Float32Array(P.n);
    tu.uCell.value = L.r * 1.1; su.uShift.value = [L.r * 0.62, -L.r * 0.8]; penLen = L.mobile ? Math.min(H * 0.4, W * 0.8) : Math.min(H * 0.68, W * 0.39);
    cap = Math.min(devicePixelRatio || 1, L.mobile ? 2 : 1.5); dpr = clock < WRITE + LEAVE ? Math.min(cap, 1.25) : cap; size();
    const D = V / 2 / Math.tan((12 * Math.PI) / 180); camera.perspective({ fov: 24, aspect: W / V, near: D * 0.35, far: D * 2.4 }); camera.position.set(W / 2, -V / 2, D);
  }

  // ---- the tube gives a little under a mouse
  let i0 = 0, i1 = 0, mx = null, my = 0;
  if (!calm) {
    addEventListener('pointermove', (e) => {
      moved = performance.now(); if (e.pointerType === 'touch') return; const x = e.clientX, y = e.clientY + scrollY;
      if (mx !== null && clock > WRITE) {
        const dx = clamp(x - mx, -60, 60), dy = clamp(e.clientY - my, -60, 60), n = Math.min(6, Math.ceil(Math.hypot(x - mx, e.clientY - my) / 24));
        for (let k = 1; k <= n; k++) { const qx = mix(mx, x, k / n), qy = mix(my + scrollY, y, k / n); for (let i = i0; i < i1; i++) { const d = Math.hypot(P.x[i] + ox[i] - qx, P.y[i] + oy[i] - qy); if (d < 62) { const f = ((1 - d / 62) ** 2 * (P.k[i] ? 10 : 22)) / n; vx[i] += dx * f; vy[i] += dy * f; } } }
      }
      mx = x; my = e.clientY;
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => { mx = null; });
  }

  // ---- frame
  const reach = (y) => { let a = P.letterN, b = P.n - 1; if (y >= P.key[b]) return P.total + 50; while (b - a > 1) { const m = (a + b) >> 1; if (P.key[m] <= y) a = m; else b = m; } return mix(P.s[a], P.s[b], clamp((y - P.key[a]) / Math.max(1e-3, P.key[b] - P.key[a]))); };
  let clock = calm || scrollY > innerHeight * 0.3 ? 99 : 0, front = 0, hx = null, hy = 0, first = true, at = -1, busy = true, moved = 0, odd = false;
  relayout();
  function frame(dt, now = 0) {
    const y = scrollY, top = clamp(y - H * OVER, 0, Math.max(0, L.doc - V)), goal = reach(y); clock += dt; tu.uTime.value += dt;
    if (y > H * 0.6) clock = Math.max(clock, 99);
    if (clock < WRITE) front = ease(clock / WRITE) * P.letters; else if (first || calm) front = goal; else front += (goal - front) * (1 - Math.exp(-dt * 6)); first = false;
    for (const k in P.marks) if (front >= P.marks[k]) reached(k);
    if (top !== at) { at = top; canvas.style.transform = `translate3d(0,${top}px,0)`; }
    busy = pen.visible || Math.abs(goal - front) > 1 || now < moved + 1200;

    // what is on the canvas right now
    i0 = P.n; i1 = 0; for (let i = 0; i < P.n; i++) if (P.y[i] > top - 120 && P.y[i] < top + V + 120) { if (i < i0) i0 = i; i1 = i + 1; }
    i1 = Math.min(i1, i0 + SPAN);
    if (!calm) for (let q = Math.min(4, Math.max(1, Math.round(dt * 120))), h = 1 / 120; q--; ) { // velocities first, then positions: updating both in one pass blows up
      for (let i = Math.max(i0, 1); i < Math.min(i1, P.n - 1); i++) { if (P.r[i] < 0) continue; const a = P.r[i - 1] < 0 ? i : i - 1, b = P.r[i + 1] < 0 ? i : i + 1, K = P.k[i] ? 330 : 90, D = P.k[i] ? 9 : 5; vx[i] += ((ox[a] + ox[b] - 2 * ox[i]) * 7600 - ox[i] * K - vx[i] * D) * h; vy[i] += ((oy[a] + oy[b] - 2 * oy[i]) * 7600 - oy[i] * K - vy[i] * D) * h; }
      for (let i = Math.max(i0, 1); i < Math.min(i1, P.n - 1); i++) { ox[i] = clamp(ox[i] + vx[i] * h, -70, 70); oy[i] = clamp(oy[i] + vy[i] * h, -70, 70); }
    }
    for (let i = i0, o = 0; i < i1; i++, o += 4) { data[o] = P.x[i] + ox[i]; data[o + 1] = top - P.y[i] - oy[i]; data[o + 2] = P.z[i]; data[o + 3] = P.r[i]; data[SPAN * 4 + o] = P.s[i]; }
    tex.needsUpdate = true; grid.setDrawRange(0, Math.max(0, i1 - i0 - 1) * (RAD - 1) * 6); tube.visible = shadow.visible = i1 - i0 > 1;
    tu.uFront.value = front; tu.uDark.value = [top - L.sec.app.y, top - L.sec.app.b];

    // the pen writes, then leaves through the top right corner
    pen.visible = clock < WRITE + LEAVE;
    if (pen.visible) {
      let i = 0; while (i < P.letterN - 1 && P.s[i] < Math.min(front, P.letters)) i++; const f = 1 - Math.exp(-dt * 40), s = clamp((clock - WRITE) / LEAVE) ** 2;
      if (hx === null) { hx = P.x[i]; hy = P.y[i]; } hx += (P.x[i] - hx) * f; hy += (P.y[i] - hy) * f;
      pen.position.set(hx + s * W * 0.45, top - hy + s * (hy + penLen * 0.3), 60); pen.scale.set(penLen); pen.rotation.set(0, 0.5, (-33 * Math.PI) / 180);
    } else if (dpr < cap && !slowed) { dpr = cap; size(); }
    renderer.render({ scene, camera, sort: false, frustumCull: false });
  }

  // ---- loop. Resolution drops if the machine can't keep up.
  let raf = 0, last = 0, lost = false, slow = 0, count = 0, slowed = false, still = -1, held = 0;
  const loop = (now) => {
    raf = requestAnimationFrame(loop); if (lost) return; const ms = now - last; last = now;
    if (calm && still === scrollY) return;
    if (!busy && still === scrollY && (odd = !odd)) { held = ms; return; } // only bubbles are moving: half the frames will do
    still = scrollY;
    if (clock > WRITE + LEAVE + 1 && ms < 120) { if (ms > 21) slow++; if (++count === 60) { if (slow > 30 && dpr > 0.8) { slowed = true; dpr = Math.max(0.8, dpr * 0.82); size(); } slow = count = 0; } }
    frame(Math.min(0.05, (ms + held) / 1000 || 0.016), now); held = 0;
  };
  const run = () => { cancelAnimationFrame(raf); if (!document.hidden) raf = requestAnimationFrame((n) => { last = n; loop(n); }); };
  frame(0); document.documentElement.classList.add('gl'); run();
  document.addEventListener('visibilitychange', run);
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; const c = document.documentElement.classList; c.remove('gl'); c.add('nogl'); });

  let t; const again = () => { clearTimeout(t); t = setTimeout(() => { relayout(); still = -1; }, 80); };
  let w = innerWidth; new ResizeObserver(() => { if (Math.abs(document.documentElement.scrollHeight - L.doc) > 1 || document.documentElement.clientWidth !== W) again(); }).observe(document.body);
  addEventListener('resize', () => { if (innerWidth !== w || !L.mobile) { w = innerWidth; again(); } }); // phones resize when the address bar hides
  return { relayout: again, get info() { return { front, total: P.total, dpr, top: canvas.style.transform, n: P.n, seen: i1 - i0 }; } };
}
