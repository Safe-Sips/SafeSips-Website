// One glass tube that runs through the whole page. It grows out of the last letter of the logo, and the drink in it follows the scroll.
//   layout.js   measures the page          letters.js  the SAFE SIPS lettering       glass.js  what glass and drink look like, shared by both
//   route.js    where the tube runs        tube.js     the tube itself               intro.js  timing of the opening
//
// The canvas is part of the page (not fixed) and a bit taller than the screen, so the browser scrolls it together with the content
// and the tube never drifts away from what it is wrapped around.
import { Renderer, Camera, Program, Mesh, Transform } from 'ogl';
import { layout } from './layout.js';
import { route } from './route.js';
import { createTube, programs as tubeP } from './tube.js';
import { createLetters, tail, programs as letterP } from './letters.js';
import { FILL, LEAD, level, flow } from './intro.js';

const OVER = 0.25; // extra canvas above and below the screen, in screen heights
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;

export async function start(canvas, calm, reached = () => {}) {
  const renderer = new Renderer({ canvas, alpha: true, antialias: true, premultipliedAlpha: true, dpr: 1, powerPreference: 'high-performance' });
  const gl = renderer.gl; if (!renderer.isWebgl2) throw new Error('WebGL2 needed');
  gl.clearColor(0, 0, 0, 0);
  const camera = new Camera(gl, { fov: 24, near: 50, far: 9000 }), scene = new Transform();
  // no opening for whoever asked for less motion, comes from another page of ours or left this one further down (page.mjs marks all of them .full before anything shows), or has scrolled on by now
  const root = document.documentElement.classList, skip = () => { if (calm || scrollY > innerHeight * 0.3) root.add('full'); return root.contains('full'); }; skip();
  const pause = () => new Promise((r) => setTimeout(r, 0)); // one shader per task keeps the page responsive
  // Let the driver compile in the background first; the real programs then come out of its cache.
  const par = gl.getExtension('KHR_parallel_shader_compile');
  if (par) {
    const warm = [...new Set([...tubeP, ...letterP])].map(([v, f]) => { const p = gl.createProgram(); for (const [t, src] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, src); gl.compileShader(h); gl.attachShader(p, h); } gl.linkProgram(p); return p; });
    for (let i = 0; i < 150 && warm.some((p) => !gl.getProgramParameter(p, par.COMPLETION_STATUS_KHR)); i++) await new Promise((r) => setTimeout(r, 16));
    warm.forEach((p) => gl.deleteProgram(p));
  }
  const add = (geometry, fragment, vertex, uniforms) => { const program = new Program(gl, { vertex, fragment, uniforms, transparent: true }); program.setBlendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); const m = new Mesh(gl, { geometry, program, frustumCulled: false }); m.setParent(scene); return m; };
  const letters = createLetters(gl, add), tube = createTube(gl, add);
  for (const step of [letters.addShadow, tube.addShadow, letters.addGlass, tube.addGlass]) { step(); await pause(); } // drawn in this order

  // ---- layout
  let L, P, W, H, V, dpr = 1, cap = 1;
  const size = () => { renderer.dpr = dpr; renderer.setSize(W, V); canvas.style.width = '100%'; canvas.style.height = V + 'px'; };
  function relayout() {
    L = layout(); P = route(L, tail(L)); W = L.W; H = L.H; V = Math.min(Math.round(H * (1 + 2 * OVER)), L.doc);
    letters.set(L); tube.set(P, L.r);
    dpr = cap = Math.min(devicePixelRatio || 1, L.mobile ? 2 : 1.5); size();
    const D = V / 2 / Math.tan((12 * Math.PI) / 180); camera.perspective({ fov: 24, aspect: W / V, near: D * 0.35, far: D * 2.4 }); camera.position.set(W / 2, -V / 2, D);
  }

  // ---- the tube gives a little under a mouse
  let mx = null, my = 0;
  if (!calm) {
    addEventListener('pointermove', (e) => {
      moved = performance.now(); if (e.pointerType === 'touch') return; const x = e.clientX, y = e.clientY + scrollY;
      if (mx !== null && clock > FILL) {
        const dx = clamp(x - mx, -60, 60), dy = clamp(e.clientY - my, -60, 60), n = Math.min(6, Math.ceil(Math.hypot(x - mx, e.clientY - my) / 24));
        for (let k = 1; k <= n; k++) for (const o of [tube, letters]) o.nudge(mix(mx, x, k / n), mix(my + scrollY, y, k / n), dx / n, dy / n);
      }
      mx = x; my = e.clientY;
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => { mx = null; });
  }

  // ---- frame
  const reach = (y) => { let a = 0, b = P.n - 1; if (y >= P.key[b]) return P.total + 50; while (b - a > 1) { const m = (a + b) >> 1; if (P.key[m] <= y) a = m; else b = m; } return mix(P.s[a], P.s[b], clamp((y - P.key[a]) / Math.max(1e-3, P.key[b] - P.key[a]))); };
  let clock = skip() ? 99 : 0, time = 0, front = 0, first = true, at = -1, busy = true, moved = 0, odd = false;
  relayout();
  function frame(dt, now = 0) {
    const y = scrollY, top = clamp(y - H * OVER, 0, Math.max(0, L.doc - V)), goal = reach(y); if (!calm) time += dt;
    clock += dt * (1 + 3 * clamp(y / H / 0.3)); // whoever scrolls on gets the rest of the opening faster
    if (first) front = clock ? goal : -LEAD * P.r[0]; else if (calm) front = goal; else front += (goal - front) * (1 - Math.exp(-dt * 6 * flow(clock, reach(0)))); first = false;
    for (const k in P.marks) if (front >= P.marks[k]) reached(k);
    if (top !== at) { at = top; canvas.style.transform = `translate3d(0,${top}px,0)`; }
    busy = clock < FILL || Math.abs(goal - front) > 1 || now < moved + 1200;

    const dark = [top - L.sec.app.y, top - L.sec.app.b];
    tube.window(top, V); if (!calm) { tube.sway(dt); letters.sway(dt); }
    letters.frame({ top, V, time, level: level(clock), front, dark }); tube.frame({ top, time, front, dark });
    renderer.render({ scene, camera, sort: false, frustumCull: false });
  }

  // ---- loop. Resolution drops if the machine can't keep up.
  let raf = 0, last = 0, lost = false, slow = 0, count = 0, still = -1, held = 0;
  const loop = (now) => {
    raf = requestAnimationFrame(loop); if (lost) return; const ms = now - last; last = now;
    if (calm && still === scrollY) return;
    if (!busy && still === scrollY && (odd = !odd)) { held = ms; return; } // only the drink itself is moving: half the frames will do
    still = scrollY;
    if (clock > FILL + 1.5 && ms < 120) { if (ms > 21) slow++; if (++count === 60) { if (slow > 30 && dpr > 0.8) { dpr = Math.max(0.8, dpr * 0.82); size(); } slow = count = 0; } }
    frame(Math.min(0.05, (ms + held) / 1000 || 0.016), now); held = 0;
  };
  const run = () => { cancelAnimationFrame(raf); if (!document.hidden) raf = requestAnimationFrame((n) => { last = n; loop(n); }); };
  frame(0); root.add('gl'); run();
  document.addEventListener('visibilitychange', run);
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; root.remove('gl'); root.add('nogl'); });

  let t; const again = () => { clearTimeout(t); t = setTimeout(() => { relayout(); still = -1; }, 80); };
  let w = innerWidth; new ResizeObserver(() => { if (Math.abs(document.documentElement.scrollHeight - L.doc) > 1 || document.documentElement.clientWidth !== W) again(); }).observe(document.body);
  addEventListener('resize', () => { if (innerWidth !== w || !L.mobile) { w = innerWidth; again(); } }); // phones resize when the address bar hides
  return { relayout: again, get info() { return { front, total: P.total, dpr, top: canvas.style.transform, n: P.n, seen: tube.seen, line: P, L }; } };
}
