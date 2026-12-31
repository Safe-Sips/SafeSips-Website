// The hero: a pen writes the logo once, puts itself down and stays still. After that it only draws when something changes.
import { Renderer, Camera, Program, Mesh, Transform, Texture, Geometry } from 'ogl';
import { S } from '../state.js';
import { DRINKS } from '../drinks.mjs';
import { buildLogo, SPAN } from './path.js';
import { penGeo } from './shapes.js';
import * as G from './shaders.js';

const WRITE = 1.15, SETTLE = 0.55; // seconds
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, ease = (t) => t * t * (3 - 2 * t);
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const COL = Object.fromEntries(Object.entries(DRINKS).map(([k, d]) => [k, { c: d.c.map(rgb), fizz: d.fizz }]));
const RAD = 13;

export async function start(canvas) {
  const hero = canvas.parentNode;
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
  const tube = new Geometry(gl, { ij: { size: 2, data: ij }, index: { data: ix } });
  const shadow = { tP: U(tex), uShift: U([0, 0]), uGrow: U(1.04), uCol: U([0.012, 0.004, 0.03, 0.15]) };
  add(tube, G.shadowF, G.tubeV, shadow); await pause();
  const pu = { uGlow: U(0.35), uRing: U([1, 0.18, 0.49]) }, pen = add(penGeo(gl), G.penF, G.meshV, pu); pen.program.cullFace = null; await pause();
  const c0 = COL[S.drink], tu = { tP: U(tex), uShift: U([0, 0]), uGrow: U(1), uCell: U(20), uFront: U(0), uSwap: U(1e6), uTime: U(0), uFizzA: U(c0.fizz), uFizzB: U(c0.fizz), uA: U(c0.c), uB: U(c0.c) };
  add(tube, G.tubeF, G.tubeV, tu);

  // ---- layout, in hero pixels
  let W, H, P, rest, len0, dpr = 0;
  // fewer pixels while something moves, full sharpness once it is still
  const size = (moving) => { const d = Math.min(devicePixelRatio || 1, moving ? 1.25 : 2); if (d === dpr) return; dpr = d; renderer.dpr = d; renderer.setSize(W, H); canvas.style.width = canvas.style.height = ''; };
  function layout() {
    const R = hero.getBoundingClientRect(), at = (q) => { const b = hero.querySelector(q).getBoundingClientRect(); return { x: b.left - R.left, y: b.top - R.top, w: b.width, b: b.bottom - R.top }; };
    W = R.width; H = R.height; const words = ['.word', '.word+.word'].map(at); P = buildLogo(words);
    for (let i = 0; i < P.n; i++) { const o = i * 4; data[o] = P.x[i]; data[o + 1] = -P.y[i]; data[o + 2] = P.z[i]; data[o + 3] = P.r[i]; data[SPAN * 4 + o] = P.s[i]; } tex.needsUpdate = true;
    const r = clamp(W * 0.0145, 10, 21); tu.uCell.value = r * 1.1; shadow.uShift.value = [r * 0.62, -r * 0.8];
    len0 = W <= 920 ? Math.min(innerHeight * 0.4, W * 0.8) : Math.min(innerHeight * 0.68, W * 0.39);
    const spot = at('.spot'); rest = { x: spot.x + spot.w * 0.04, y: spot.b, a: spot.w > (spot.b - spot.y) * 1.4 ? 24 : 57, z: 60 };
    rest.len = Math.min(spot.w / Math.cos((rest.a * Math.PI) / 180), (spot.b - spot.y) / Math.sin((rest.a * Math.PI) / 180)) * 0.94;
    dpr = 0;
    const D = H / 2 / Math.tan((12 * Math.PI) / 180); camera.perspective({ fov: 24, aspect: W / H, near: D * 0.35, far: D * 2.4 }); camera.position.set(W / 2, -H / 2, D);
    tube.setDrawRange(0, (P.n - 1) * (RAD - 1) * 6);
  }
  layout();

  let clock = S.calm || scrollY > innerHeight * 0.5 ? 99 : 0, drink = S.drink, swap = 1e6, hx = null, hy = 0, raf = 0, last = 0, lost = false;
  function frame(dt) {
    clock += dt; tu.uTime.value += dt; let busy = clock < WRITE + SETTLE;
    const k = ease(clamp(clock / WRITE)), front = k >= 1 ? P.total + 100 : k * P.total; tu.uFront.value = front;
    // a new drink pushes the old one out
    if (S.drink !== drink) { tu.uB.value = COL[drink].c; tu.uFizzB.value = COL[drink].fizz; drink = S.drink; tu.uA.value = COL[drink].c; tu.uFizzA.value = COL[drink].fizz; swap = S.calm ? 1e6 : -20; }
    if (swap < 1e6) { swap += (dt * P.total) / 0.7; if (swap > P.total) swap = 1e6; else busy = true; } tu.uSwap.value = swap;
    // pen: writes, then lies down
    let p = rest; const s = ease(clamp((clock - WRITE) / SETTLE));
    if (s < 1) { let i = 0; while (i < P.n - 1 && P.s[i] < Math.min(front, P.total)) i++; const f = 1 - Math.exp(-dt * 40); if (hx === null) { hx = P.x[i]; hy = P.y[i]; } hx += (P.x[i] - hx) * f; hy += (P.y[i] - hy) * f; p = { x: mix(hx, rest.x, s), y: mix(hy, rest.y, s), a: mix(57, rest.a, s), len: mix(len0, rest.len, s), z: 60 }; }
    pu.uGlow.value = mix(1.3, 0.5, s); pen.position.set(p.x, -p.y, p.z); pen.scale.set(p.len); pen.rotation.order = 'ZXY'; pen.rotation.set(0, 0.5, ((p.a - 90) * Math.PI) / 180);
    size(busy); renderer.render({ scene, camera, sort: false, frustumCull: false }); return busy;
  }
  const loop = (now) => { raf = 0; if (lost) return; const dt = Math.min(0.034, last ? (now - last) / 1000 : 0.016); last = now; if (frame(dt)) raf = requestAnimationFrame(loop); else last = 0; };
  function wake() { if (!raf && !lost) raf = requestAnimationFrame(loop); }
  frame(0); document.documentElement.classList.add('gl'); wake();

  let t; new ResizeObserver(() => { const R = hero.getBoundingClientRect(); if (Math.abs(R.width - W) < 1 && Math.abs(R.height - H) < 1) return; clearTimeout(t); t = setTimeout(() => { layout(); frame(0); wake(); }, 60); }).observe(hero);
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; const c = document.documentElement.classList; c.remove('gl'); c.add('nogl'); });
  return { redraw: wake, relayout() { layout(); frame(0); wake(); }, get idle() { return !raf; } };
}
