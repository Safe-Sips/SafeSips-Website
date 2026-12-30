import {
  WebGLRenderer, Scene, PerspectiveCamera, OrthographicCamera, WebGLRenderTarget, HalfFloatType, LinearFilter, Mesh, PlaneGeometry, ShaderMaterial,
  Color, Vector2, Vector3, Group, PMREMGenerator, BoxGeometry, MeshBasicMaterial, BackSide, DoubleSide, FrontSide, AdditiveBlending, CanvasTexture,
  LatheGeometry, CircleGeometry, TorusGeometry, InstancedBufferGeometry, InstancedBufferAttribute, BufferGeometry, BufferAttribute, Points,
  TubeGeometry, CatmullRomCurve3, DirectionalLight, SphereGeometry, Euler,
} from 'three';
import * as G from './shaders.js';
import { makePen } from './pen.js';
import { CH, clamp, lerp, smooth, track } from './timeline.js';

const mat = (vertexShader, fragmentShader, uniforms, o = {}) => new ShaderMaterial({ vertexShader, fragmentShader, uniforms, ...o });
const U = (v) => ({ value: v });
const rnd = (() => { let s = 7; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; })();
const Z = 20, HALF = Math.tan((14 * Math.PI) / 180) * Z;

function environment(r) {
  // a dark studio with a few soft boxes; this is what the matte black reflects
  const s = new Scene(); s.background = new Color(0x0a0d16);
  const box = (c, k, x, y, z, w, h, d) => { const m = new Mesh(new BoxGeometry(w, h, d), new MeshBasicMaterial({ color: new Color(c).multiplyScalar(k), side: DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  box('#ffffff', 9, -7, 3, 4, 1.6, 11, 0.1); box('#ffd6ec', 5, 8, 2, 1.5, 1.4, 12, 0.1); box('#ff1493', 7, 6, -2, -6, 3, 8, 0.1);
  box('#5b9bff', 6, -7, -1, -5, 3, 9, 0.1); box('#ffffff', 2.4, 0, 9, 1, 9, 5, 0.1); box('#b8c5d6', 0.7, 0, 0, 10, 9, 7, 0.1); box('#ff9ed2', 0.8, 0, -9, 2, 10, 6, 0.1);
  const p = new PMREMGenerator(r), t = p.fromScene(s, 0.025).texture; p.dispose(); return t;
}

function makeGlass(res, scene) {
  const g = new Group(), T = 1.27, B = 1.02, H = 3.7, L = 2.55; // top and bottom radius, height, liquid level
  const at = (y, k = 0) => lerp(B, T, y / H) - k;
  const u = { scene, res: U(res), edge: U(new Color('#cfdcf5')), bend: U(0.055), solid: U(0), o: U(1) };
  const wall = new LatheGeometry([new Vector2(0, 0), new Vector2(B - 0.12, 0), new Vector2(B - 0.02, 0.03), new Vector2(at(0.12), 0.12), new Vector2(at(1), 1), new Vector2(at(2.4), 2.4), new Vector2(T, H)], 96);
  const front = new Mesh(wall, mat(G.SURF_V, G.GLASS, u, { side: FrontSide, transparent: true, depthWrite: false }));
  const base = new Mesh(new LatheGeometry([new Vector2(0, 0.06), new Vector2(at(0.06, 0.08), 0.06), new Vector2(at(0.34, 0.07), 0.3), new Vector2(at(0.4, 0.2), 0.39), new Vector2(0, 0.36)], 96), mat(G.SURF_V, G.GLASS, { ...u, bend: U(0.13), solid: U(0.35) }, { side: FrontSide, transparent: true, depthWrite: false }));
  const lipG = new TorusGeometry(T - 0.035, 0.035, 14, 120); lipG.rotateX(Math.PI / 2); lipG.translate(0, H, 0);
  const lipM = mat(G.SURF_V, G.ICE, { o: u.o }, { transparent: true, depthWrite: false });
  const back = new Mesh(wall, mat(G.SURF_V, G.BACK, u, { side: BackSide, transparent: true, depthWrite: false }));
  const tint = U(new Color('#ffd98a')), time = U(0), wave = U(0), hit = U(new Vector2());
  const liquid = new Mesh(new LatheGeometry([new Vector2(at(0.4, 0.13), 0.4), new Vector2(at(1, 0.09), 1), new Vector2(at(L, 0.09), L)], 96), mat(G.SURF_V, G.LIQUID, { scene, res: u.res, mid: U(new Vector2(0.5, 0.5)), tint, time, o: u.o, wave }, { transparent: true, depthWrite: false }));
  const surfG = new CircleGeometry(at(L, 0.09), 96); surfG.rotateX(-Math.PI / 2);
  const surface = new Mesh(surfG, mat(G.SURF_V, G.SURFACE, { tint, time, wave, hit, o: u.o }, { transparent: true, depthWrite: false, side: DoubleSide })); surface.position.y = L;
  const ice = new Group(), iceM = mat(G.SURF_V, G.ICE, { o: u.o }, { transparent: true, depthWrite: false });
  for (const [x, y, z, a, b] of [[-0.42, 2.32, -0.35, 0.5, 0.3], [0.45, 2.2, -0.42, -0.4, 0.7], [-0.1, 1.6, -0.45, 0.9, -0.5]]) { const m = new Mesh(roundBox(0.62), iceM); m.position.set(x, y, z); m.rotation.set(a, b, a * b); m.userData = { y, a }; ice.add(m); }
  const n = 46, d = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const r = Math.sqrt(rnd()) * 0.86, a = rnd() * 6.28; d.set([Math.cos(a) * r, rnd(), Math.sin(a) * r, 0.4 + rnd() * 0.9], i * 4); }
  const bg = new BufferGeometry(); bg.setAttribute('position', new BufferAttribute(new Float32Array(n * 3), 3)); bg.setAttribute('d', new BufferAttribute(d, 4));
  const px = U(1), bub = new Points(bg, mat(G.BUB_V, G.BUB, { time, px, top: U(L), o: u.o }, { transparent: true, depthWrite: false })); bub.frustumCulled = false;
  g.add(back, ice, bub, surface);
  const over = new Group(); over.add(base, liquid, front, new Mesh(lipG, lipM)); [base, liquid, front].forEach((m, i) => { m.renderOrder = i; }); over.children[3].renderOrder = 4;
  back.renderOrder = 1; ice.children.forEach((m) => { m.renderOrder = 2; }); bub.renderOrder = 3; surface.renderOrder = 4;
  return { g, over, L, set(t, w, o, h) { time.value = t; wave.value = w; u.o.value = o; px.value = h; ice.children.forEach((m, i) => { m.position.y = m.userData.y + Math.sin(t * 0.9 + i * 2) * 0.035; m.rotation.z = m.userData.a * 0.4 + Math.sin(t * 0.5 + i) * 0.08; }); }, hit: hit.value };
}
function roundBox(s) { // a cube pushed toward a sphere: melted ice
  const b = new BoxGeometry(s, s, s, 10, 10, 10), p = b.attributes.position, v = new Vector3(), n = b.attributes.normal, h = s / 2, r = 0.13;
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const c = v.clone().clampScalar(-h + r, h - r), d = v.sub(c).normalize(); n.setXYZ(i, d.x, d.y, d.z); p.setXYZ(i, c.x + d.x * r, c.y + d.y * r, c.z + d.z * r); }
  return b;
}
function petalGeo(nu, nv) { const g = new PlaneGeometry(2, 1, nu, nv); g.translate(0, 0.5, 0); return g; }
function flower({ n, W, L, P, curl, cup, open, c, eye, glow = 0.5 }, time) {
  const src = petalGeo(8, 12), g = new InstancedBufferGeometry(); g.index = src.index; g.attributes.position = src.attributes.position;
  const d = new Float32Array(n * 4); for (let i = 0; i < n; i++) d.set([i * 2.39996, (i + 0.5) / n, 0.92 + rnd() * 0.16, rnd()], i * 4);
  g.setAttribute('d', new InstancedBufferAttribute(d, 4)); g.instanceCount = n;
  const u = { bloom: U(0), W: U(W), L: U(L), P: U(P), curl: U(curl), cup: U(cup), open: U(open), time, c0: U(new Color(c[0])), c1: U(new Color(c[1])), c2: U(new Color(c[2])), o: U(1), glow: U(glow) };
  const m = new Mesh(g, mat(G.PETAL_V, G.PETAL, u, { side: DoubleSide })); m.frustumCulled = false;
  const grp = new Group(); grp.add(m);
  if (eye) { const e = new Group(), em = new MeshBasicMaterial({ color: new Color(eye[0]) }), sm = new MeshBasicMaterial({ color: new Color(eye[1]).multiplyScalar(1.25) }); e.add(new Mesh(new SphereGeometry(0.17, 24, 16), em)); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.2 + 0.13 * (i % 3) / 2, x = new Mesh(new SphereGeometry(0.026, 8, 6), sm); x.position.set(Math.cos(a) * r, Math.sin(a) * r, 0.2 + 0.05 * (i % 2)); e.add(x); } grp.add(e); grp.userData.eye = e; }
  grp.userData.u = u; return grp;
}

const rest = () => new Promise((f) => setTimeout(f)); // hand the main thread back between heavy steps

export async function start(canvas, S) {
  const r = new WebGLRenderer({ canvas, antialias: false, alpha: false, stencil: false, powerPreference: 'high-performance' });
  if (!r.capabilities.isWebGL2) throw new Error('needs WebGL 2');
  r.autoClear = false;
  const lost = () => { document.documentElement.classList.remove('gl'); document.documentElement.classList.add('no-gl'); };
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost(); });
  canvas.addEventListener('webglcontextrestored', () => location.reload());

  /* targets */
  const opt = { type: HalfFloatType, minFilter: LinearFilter, magFilter: LinearFilter };
  const A = new WebGLRenderTarget(4, 4, { ...opt, samples: 4 }), B = new WebGLRenderTarget(4, 4, { ...opt, samples: 4, depthBuffer: false });
  const b1 = new WebGLRenderTarget(4, 4, { ...opt, depthBuffer: false }), b2 = b1.clone();
  const res = new Vector2(), half = new Vector2();
  const quad = new Mesh(new PlaneGeometry(2, 2)); quad.frustumCulled = false; const qs = new Scene(); qs.add(quad); const qc = new OrthographicCamera();
  const nodepth = { depthTest: false, depthWrite: false };
  const mCopy = mat(G.FULL, G.COPY, { map: U(null) }, nodepth), mBright = mat(G.FULL, G.BRIGHT, { map: U(null) }, nodepth), mBlur = mat(G.FULL, G.BLUR, { map: U(null), dir: U(new Vector2()) }, nodepth);
  const mFinal = mat(G.FULL, G.FINAL, { map: U(null), bl: U(null), time: U(0), fade: U(0), fc: U(new Color('#000c20')) }, nodepth);
  const pass = (m, to) => { quad.material = m; r.setRenderTarget(to); r.render(qs, qc); };

  /* background, in screen pixels */
  const time = U(0), beat = U(0);
  const flat = new Scene(), flatTop = new Scene(), px = new OrthographicCamera(0, 1, 1, 0, -10, 10);
  const mSky = mat(G.FULL, G.SKY, { a: U(new Color()), b: U(new Color()), c: U(new Color()), ptr: U(new Vector2(0.5, 0.5)), asp: U(1), glow: U(0), gc: U(new Color()) }, nodepth);
  const skies = CH.map((c) => c.sky.map((x) => new Color(x)));
  const nb = 34, bk = new InstancedBufferGeometry(), pg = new PlaneGeometry(2, 2); bk.index = pg.index; bk.attributes.position = pg.attributes.position; bk.attributes.uv = pg.attributes.uv;
  { const d = new Float32Array(nb * 4), c = new Float32Array(nb * 3), cs = ['#ffd6ec', '#ffffff', '#ffc04d', '#7a2cff', '#ffd6ec'].map((x) => new Color(x)); for (let i = 0; i < nb; i++) { d.set([rnd(), rnd(), 0.012 + rnd() ** 2 * 0.085, 0.3 + rnd()], i * 4); cs[i % 5].toArray(c, i * 3); } bk.setAttribute('d', new InstancedBufferAttribute(d, 4)); bk.setAttribute('col', new InstancedBufferAttribute(c, 3)); bk.instanceCount = nb; }
  const mBk = mat(G.BOKEH_V, G.BOKEH, { res: U(new Vector2(1, 1)), time, o: U(0), beat }, { transparent: true, ...nodepth }), bokeh = new Mesh(bk, mBk); bokeh.frustumCulled = false; bokeh.renderOrder = -1; flat.add(bokeh);

  /* headings, drawn from the real DOM text so layout stays CSS */
  let texts = [];
  function layoutText() {
    texts.forEach((x) => { x.mesh.removeFromParent(); x.mesh.material.uniforms.map.value.dispose(); x.mesh.material.dispose(); x.mesh.geometry.dispose(); }); texts = [];
    const o = canvas.getBoundingClientRect(), d = Math.min(devicePixelRatio, 2);
    for (const c of S.chapters) c.el.querySelectorAll('.big .ln').forEach((ln, i) => {
      if (!ln.dataset.w) { ln.innerHTML = ln.textContent.split(' ').map((w) => `<span class="w">${w}</span>`).join(' '); ln.dataset.w = 1; }
      const words = [...ln.children].map((e) => ({ s: e.textContent.toLocaleUpperCase(document.documentElement.lang), b: e.getBoundingClientRect() }));
      const cs = getComputedStyle(ln), pad = parseFloat(cs.fontSize) * 0.12, y0 = parseFloat(c.el.style.getPropertyValue('--y') || 0);
      const l = Math.min(...words.map((w) => w.b.left)) - pad, t = Math.min(...words.map((w) => w.b.top)) - pad, R = Math.max(...words.map((w) => w.b.right)) + pad, bt = Math.max(...words.map((w) => w.b.bottom)) + pad;
      const w = R - l, h = bt - t, k = Math.min(d, 4096 / Math.max(w, h)), cv = document.createElement('canvas'); cv.width = Math.ceil(w * k); cv.height = Math.ceil(h * k);
      const g = cv.getContext('2d'); g.scale(k, k); g.font = `${cs.fontSize} ${cs.fontFamily}`; g.fillStyle = '#fff'; g.textBaseline = 'alphabetic';
      const asc = g.measureText('H').fontBoundingBoxAscent; words.forEach((x) => g.fillText(x.s, x.b.left - l, x.b.top - t + asc));
      const map = new CanvasTexture(cv); map.anisotropy = 4; map.generateMipmaps = false; map.minFilter = LinearFilter;
      const m = new Mesh(new PlaneGeometry(w, h), mat(G.PLANE, G.TEXT, { map: U(map), color: U(new Color(CH[c.i].ink)), o: U(1), time, asp: U(w / h) }, { transparent: true, ...nodepth }));
      // the pen threads the first headline: over the top line, under the second
      const front = c.i === 0 && i === 1; (front ? flatTop : flat).add(m);
      texts.push({ mesh: m, c, x: l - o.left + w / 2, y: t - o.top + h / 2 - y0, i });
    });
  }

  /* the world */
  const world = new Scene(), over = new Scene(), cam = new PerspectiveCamera(28, 1, 0.1, 80);
  await rest(); world.environment = environment(r); await rest(); world.environmentIntensity = 1.0;
  const key = new DirectionalLight(0xffffff, 1.1); key.position.set(-4, 6, 8); world.add(key);
  await rest();
  const pen = makePen(), hold = new Group(); hold.add(pen); world.add(hold); // hold tilts, pen spins on its own axis
  pen.traverse((m) => { if (m.isMesh) m.frustumCulled = false; });
  const sceneTex = { value: null }, gA = makeGlass(res, sceneTex), gB = makeGlass(res, sceneTex);
  world.add(gA.g, gB.g); over.add(gA.over, gB.over);

  await rest();
  const rings = new Mesh(new PlaneGeometry(12, 12), mat(G.PLANE, G.RINGS, { time, o: U(0), color: U(new Color('#ff1493')) }, { transparent: true, depthWrite: false, blending: AdditiveBlending })); world.add(rings);

  const nd = 26, dg = new InstancedBufferGeometry(), ps = petalGeo(4, 6); dg.index = ps.index; dg.attributes.position = ps.attributes.position;
  { const d = new Float32Array(nd * 4); for (let i = 0; i < nd; i++) d.set([rnd() * 2 - 1, rnd(), rnd() * 9 - 5, rnd()], i * 4); dg.setAttribute('d', new InstancedBufferAttribute(d, 4)); dg.instanceCount = nd; }
  const mDrift = mat(G.DRIFT_V, G.PETAL, { time, half_: U(half), L: U(1), c0: U(new Color('#ff6db9')), c1: U(new Color('#ff8fcb')), c2: U(new Color('#ffe6f3')), o: U(1), glow: U(0) }, { side: DoubleSide, transparent: true });
  const drift = new Mesh(dg, mDrift); drift.frustumCulled = false; world.add(drift);

  /* inside the pen: one stem becomes three, and each one flowers */
  const garden = new Group(); world.add(garden);
  const kinds = [
    { n: 110, W: 0.17, L: 1.85, P: 1.05, curl: 0.5, cup: 0.6, open: 1.36, glow: 1.2, c: ['#e04a00', '#ffa200', '#ffe27a'] },
    { n: 21, W: 0.66, L: 1.75, P: 0.74, curl: 0.75, cup: 0.3, open: 1.12, glow: 0.2, c: ['#0616b0', '#0a6cff', '#9fdcff'], eye: ['#040a2c', '#ffe08a'] },
    { n: 62, W: 0.4, L: 1.78, P: 0.8, curl: -0.3, cup: 0.5, open: 1.42, glow: 0.9, c: ['#b00068', '#ff0f8f', '#ffa6d6'] },
  ];
  await rest();
  const flowers = kinds.map((k) => flower(k, time));
  let stems = [], heads = [];
  function plant() {
    stems.forEach((s) => { s.removeFromParent(); s.geometry.dispose(); }); stems = []; heads = [];
    const w = S.wide, sq = !w && S.H < 760, sw = w && S.H < 800, tiny = w && S.H < 480, cx = w ? half.x * 0.36 : 0, gap = w ? Math.min(half.x * 0.4, 3.75) : half.x * 0.64, y = tiny ? [-0.1, 0.5, -0.1] : sw ? [0.3, 1.1, 0.3] : w ? [0.55, 1.5, 0.55] : sq ? [0.75, 1.7, 0.75] : [0.5, 1.75, 0.5], sc = w ? Math.min(tiny ? 0.75 : sw ? 0.9 : 1, half.x / 8.9) : Math.min(sq ? 0.62 : 0.82, half.x / 3.5);
    flowers.forEach((f, i) => {
      const x = cx + (i - 1) * gap, z = i === 1 ? 0.3 : 0;
      const curve = new CatmullRomCurve3([[cx, -7.4, 0], [cx, -5.6, 0], [cx + (x - cx) * 0.1, -4.5, 0], [cx + (x - cx) * 0.75, -3.0, 0], [x + (i - 1) * 0.14, -1.4, 0.1], [x, y[i] - 0.25, z - 0.3]].map((p) => new Vector3(...p)), false, 'catmullrom', 0.5);
      const m = new Mesh(new TubeGeometry(curve, 180, 0.115 * Math.max(sc, 0.7), 18), mat(G.SURF_V, G.STEM, { color: U(new Color(['#ffb01c', '#2b8cff', '#ff2a9d'][i])), grow: U(0), time, o: U(1) }, { transparent: true, depthWrite: false }));
      m.renderOrder = 2; stems.push(m); garden.add(m); f.position.set(x, y[i], z); f.userData.s = sc; f.userData.r = new Euler(-0.42 + (i === 1 ? 0.08 : 0), (i - 1) * -0.3, 0); garden.add(f); heads.push(new Vector3(x, y[i], z));
    });
  }

  /* choreography. x and y are fractions of the half-screen, so one score fits every size */
  let P = {}, dipY = 0;
  function score() {
    const w = S.wide, sq = !w && S.H < 760, sw = w && S.H < 800, tiny = w && S.H < 480, T = (...k) => track(k), F = pen.userData.total;
    const ex = w ? Math.min(1.25, (half.x * 1.84) / F) : Math.min(0.62, (HALF * (sq ? 0.9 : 1.08)) / F);
    const gs = tiny ? 0.8 : w ? Math.min(1.24, half.x * 0.17) : Math.min(sq ? 0.7 : 0.92, half.x * 0.35), gy = tiny ? -1.5 : sw ? -2.25 : w ? -2.55 : sq ? -0.9 : -1.4, dgs = w ? 1.42 : Math.min(sq ? 1 : 1.3, half.x * 0.52), dgy = w ? -4.15 : sq ? -0.6 : -0.8, ps = w ? 0.78 : 0.6;
    dipY = dgy + gA.L * dgs - 1.45 * dgs + 4.3 * ps;
    const px0 = w ? 0.42 : 0.1, heroS = w ? Math.min(1.24, half.x / 6.6) : Math.min(sq ? 0.64 : 0.73, half.x * 0.33);
    const pocket = document.querySelector('.pocket').getBoundingClientRect(), py = parseFloat(document.querySelector('.dawn').style.getPropertyValue('--py') || 0), dawnY = parseFloat(document.querySelector('.dawn').style.getPropertyValue('--y') || 0), o = canvas.getBoundingClientRect();
    const hem = -(((pocket.top - o.top - py - dawnY) / S.H) * 2 - 1), fx = ((pocket.right - o.left - (w ? 96 : 74)) / S.W) * 2 - 1, fs = sw ? 0.5 : w ? 0.62 : sq ? 0.4 : 0.5, sx = tiny ? 0.06 : 0.2;
    P = {
      x: T([0, w ? 0.13 : 0.2], [0.55, w ? 0.18 : 0.2], [1.05, w ? 0.5 : 0.02], [1.86, w ? 0.5 : 0.02], [2.16, w ? 0 : -0.3], [2.86, w ? 0 : -0.3], [3.2, w ? 0.3 : 0], [3.9, px0], [4.7, px0], [5.5, w ? sx : -0.5], [6.84, w ? sx : -0.5], [7.14, w ? (tiny ? 0.44 : 0.68) : 0.1], [7.78, w ? (tiny ? 0.44 : 0.68) : 0.1], [8.02, fx], [9, fx]),
      y: T([0, w ? 0.13 : sq ? 0.38 : 0.34], [0.6, w ? 0.2 : sq ? 0.38 : 0.34], [1.05, w ? 0 : 0.3], [1.86, w ? 0 : 0.3], [2.16, w ? (tiny ? -0.2 : sw ? -0.3 : -0.2) : sq ? 0.03 : -0.04], [2.86, w ? (tiny ? -0.2 : sw ? -0.3 : -0.2) : sq ? 0.03 : -0.04], [3.14, 2.4], [3.95, 2.4], [4.3, dipY / HALF + (w ? 0.42 : 0.3)], [4.56, dipY / HALF], [4.95, dipY / HALF], [5.0, -2.6], [5.94, -2.6], [6.24, w ? 0 : sq ? 0.42 : 0.36], [6.84, w ? 0 : sq ? 0.42 : 0.36], [7.14, w ? 0.02 : 0.34], [7.78, w ? 0.02 : 0.34], [7.98, 2.6], [8.12, 2.6], [8.62, hem - (1.85 * fs) / HALF], [9, hem - (1.85 * fs) / HALF]),
      z: T([0, w ? -0.86 : -0.42], [0.6, -0.7], [1.05, -0.17], [1.86, -0.17], [2.16, w ? -Math.PI / 2 : 0], [2.86, w ? -Math.PI / 2 : 0], [3.2, -0.7], [3.95, -0.2], [4.56, -0.1], [5, -0.1], [5.94, 0.4], [6.24, 0.2], [6.84, 0.2], [7.14, w ? 1.12 : 1.0], [7.78, w ? 1.12 : 1.0], [8.05, 0], [9, 0]),
      ry: T([0, 0.35], [1, 0.1], [1.9, -0.5], [2.2, w ? -0.1 : 0], [2.86, w ? -0.1 : 0], [4, -1.2], [4.56, 0], [5, 0], [5.95, -1.6], [6.3, 0], [6.9, 0], [7.2, -0.4], [8, 2], [8.6, 0.75], [9, 0.75]),
      s: T([0, heroS], [1.05, w ? 1.02 : 0.66], [1.86, w ? 1.02 : 0.66], [2.16, ex], [2.86, ex], [3.2, 0.9], [3.95, ps], [5, ps], [5.94, w ? 0.95 : sq ? 0.5 : 0.58], [6.9, w ? 0.95 : sq ? 0.5 : 0.58], [7.2, w ? 1.02 : 0.62], [8, fs], [9, fs]),
      e: T([1.94, 0], [2.34, 1], [2.72, 1], [2.94, 0]),
      led: T([0, 1.35], [1, 1.5], [2, 1.7], [4, 1.1], [4.5, 1.2], [5.9, 1.4], [6.1, 2.2], [6.9, 2.2], [7.2, 1.4], [9, 1.4]),
      cart: T([0, 0.7], [2.1, 0.25], [2.4, 0.95], [2.8, 0.95], [3.2, 0.1], [4.5, 0.05], [4.86, 1.5], [6, 1.25], [7, 0.8], [8, 0.3]),
      ax: T([2.86, w ? -0.31 : -0.5], [3.8, w ? -0.31 : -0.5], [4.12, px0], [9, px0]), bx: T([3.8, w ? 0.31 : 0.5], [4.12, w ? 1.6 : 1.9]),
      gy: T([2.9, gy - 11], [3.2, gy], [3.82, gy], [4.12, dgy], [9, dgy]), gs: T([3.8, gs], [4.12, dgs]), by: T([2.95, gy - 11], [3.26, gy]),
      grow: T([4.98, 0.04], [5.42, 1]), dive: T([4.62, 0], [4.93, 1]), fade: T([4.8, 0], [4.93, 1], [4.97, 1], [5.12, 0]),
      out: T([5.84, 0], [6.02, 1]), bk: T([2.86, 0], [3.1, 1], [4.7, 1], [4.9, 0]),
      drift: T([0, 1], [0.8, 0.9], [1.1, 0], [8, 0], [8.25, 1]), ring: T([6.12, 0], [6.3, 1], [6.8, 1], [6.95, 0]),
      glow: T([4.9, 0], [5.4, 0.35], [5.9, 0.3], [6.1, 0.4], [6.9, 0.35], [7.2, 0]),
    };
  }

  let dpr = Math.min(devicePixelRatio, S.wide ? 1.75 : 2), W = 0, H = 0, redo = 0, slow = 0, seen = 0;
  const labels = [...document.querySelectorAll('#parts li')], names = [...document.querySelectorAll('#names li')];
  const v = new Vector3(), v2 = new Vector3();
  const place = (el, p, o, dx = 0, dy = 0) => { v2.copy(p).project(cam); el.style.transform = `translate(${((v2.x * 0.5 + 0.5) * S.W + dx).toFixed(1)}px,${((-v2.y * 0.5 + 0.5) * S.H + dy).toFixed(1)}px)`; el.style.opacity = o.toFixed(3); };

  function size() {
    r.setPixelRatio(dpr); r.setSize(W, H, false); const w = Math.round(W * dpr), h = Math.round(H * dpr);
    A.setSize(w, h); B.setSize(w, h); b1.setSize(w >> 2, h >> 2); b2.setSize(w >> 2, h >> 2); res.set(w, h);
  }
  function resize() {
    if (S.W === W && S.H === H) return; const first = !W; W = S.W; H = S.H;
    cam.aspect = W / H; cam.updateProjectionMatrix(); half.set(HALF * cam.aspect, HALF);
    px.right = W; px.top = H; px.updateProjectionMatrix(); mBk.uniforms.res.value.set(W, H); mSky.uniforms.asp.value = W / H;
    size(); score(); plant(); clearTimeout(redo);
    if (first) layoutText(); else redo = setTimeout(() => { layoutText(); score(); }, 120);
  }

  
  function render(dt) {
    if (!W || r.getContext().isContextLost()) return;
    const t = S.t, tm = S.calm ? 3 : S.time; time.value = tm; beat.value = S.beat || 0;
    // drop resolution before dropping frames
    if (++seen > 40 && !S.calm) { slow = lerp(slow, dt > 0.024 ? 1 : 0, 0.04); if (slow > 0.6 && dpr > 0.8) { dpr = Math.max(0.75, dpr * 0.8); slow = 0; seen = 0; size(); } }

    /* sky */
    const i = Math.min(Math.floor(t), CH.length - 1), f = t - i, u = mSky.uniforms;
    const j = f > 0.84 && i < CH.length - 1 ? i + 1 : i, back = f < 0.1 && i > 0 ? i - 1 : i;
    const k = j > i ? smooth(0.84, 1.1, f) : back < i ? smooth(0.84, 1.1, f + 1) : 0, a = j > i ? i : back, b = j > i ? j : i;
    ['a', 'b', 'c'].forEach((n, q) => u[n].value.lerpColors(skies[a][q], skies[b][q], k));
    u.ptr.value.set(lerp(0.5, S.wide ? 0.68 : 0.5, smooth(4.5, 5, t)), 0.62); u.glow.value = P.glow(t); u.gc.value.set(t < 5.95 ? '#1c4fa8' : '#ff1493');
    mBk.uniforms.o.value = P.bk(t); bokeh.visible = P.bk(t) > 0.01;

    /* text */
    for (const x of texts) { const o = x.c.o; x.mesh.visible = o > 0.004; if (!x.mesh.visible) continue; const m = x.mesh.material.uniforms; m.o.value = o; x.mesh.position.set(x.x, H - (x.y + x.c.y), 0); }

    /* camera */
    const dive = P.dive(t) * (t < 4.96 ? 1 : 0), par = S.calm ? 0 : 1;
    const inPen = t > 4.96 && t < 5.93;
    cam.position.set(S.px * 0.35 * par * (1 - dive), -S.py * 0.22 * par * (1 - dive), Z);
    cam.lookAt(0, 0, 0);

    /* pen */
    const idle = S.calm ? 0 : 1, sc = P.s(t);
    hold.visible = !inPen; hold.position.set(P.x(t) * half.x, P.y(t) * HALF + Math.sin(tm * 0.9) * 0.07 * idle * (1 - smooth(4.2, 4.5, t) * (1 - smooth(5, 6, t))) * (1 - smooth(8.1, 8.5, t)), 0);
    const loose = 1 - smooth(2, 2.2, t) * (1 - smooth(2.8, 3.1, t));
    hold.rotation.set(0.05 * loose + S.py * 0.05 * idle * loose, S.px * 0.1 * idle * loose, P.z(t) + Math.sin(tm * 0.6) * 0.018 * idle * loose);
    hold.scale.setScalar(sc);
    const own = smooth(0.95, 1.1, t) * (1 - smooth(1.82, 2, t)); if (own < 0.01) S.spin = 0;
    pen.rotation.y = P.ry(t) + Math.sin(tm * 0.45) * 0.16 * idle * loose + (S.spin + (own ? Math.sin(tm * 0.35) * 0.5 * idle : 0)) * own;
    const pulse = 0.5 + 0.5 * Math.sin(tm * 3.4), sig = P.ring(t);
    pen.userData.set(P.e(t), P.led(t) * lerp(1, 0.55 + pulse * 0.9, Math.max(sig, 0.35) * idle) + S.burst * 3, P.cart(t));
    if (dive) { v.set(0, -0.35, 0).applyMatrix4(hold.matrixWorld); cam.position.lerp(v2.set(v.x, v.y, 2.2), dive * dive); cam.rotation.set(0, 0, 0); }
    cam.updateMatrixWorld(); hold.updateMatrixWorld(true);

    /* part labels follow the parts */
    const lo = smooth(2.24, 2.36, t) * (1 - smooth(2.7, 2.8, t));
    if (lo > 0 || labels.on) { labels.on = lo > 0; let low = -1e9; pen.userData.labels.forEach((p, n) => { v.set(0, p.center + p.g.position.y, 0).applyMatrix4(pen.matrixWorld); if (S.wide) place(labels[n], v, lo, 0, (0.42 * sc * H) / (2 * HALF) + 10); else { const y = (0.5 - v2.copy(v).project(cam).y * 0.5) * H, k = labels[n].offsetHeight / 2, yy = Math.max(y, low + k + 5); low = yy + k; place(labels[n], v, lo, (0.42 * sc * H) / (2 * HALF) + 10, yy - y); } }); }

    /* glasses */
    const gv = t > 2.86 && t < 4.96; gA.g.visible = gA.over.visible = gv; gB.g.visible = gB.over.visible = gv && t < 4.14;
    if (gv) {
      const s = P.gs(t), wv = S.calm ? 0 : smooth(4.42, 4.55, t) * 1.2; let n = 0;
      for (const [g, x, y] of [[gA, P.ax(t), P.gy(t)], [gB, P.bx(t), P.by(t)]]) {
        const lift = S.chosen === n ? 1 : 0; g.lift = lerp(g.lift || 0, lift, 1 - Math.exp(-dt * 7));
        g.g.position.set(x * half.x, y + g.lift * 0.35, 0); g.g.scale.setScalar(s); g.g.rotation.set(0.2, 0, Math.sin(tm * 6) * 0.02 * g.lift * idle); g.over.position.copy(g.g.position); g.over.scale.copy(g.g.scale); g.over.rotation.copy(g.g.rotation);
        g.set(tm, wv + g.lift * 0.5 + (S.beat || 0) * 0.35, 1, res.y * 2); n++;
      }
    }

    /* garden */
    garden.visible = t > 4.94 && t < 6.04;
    if (garden.visible) {
      const out = P.out(t), gr = P.grow(t); garden.position.set(0, -out * 9, 0);
      stems.forEach((m, n) => { m.material.uniforms.grow.value = clamp(gr * 1.12 - Math.abs(n - 1) * 0.05); });
      flowers.forEach((fl, n) => {
        const bl = smooth(5.4 + n * 0.03, 5.66 + n * 0.03, t); fl.userData.u.bloom.value = bl; const s = fl.userData.s * lerp(0.42, 1, bl) * smooth(5.38 + n * 0.02, 5.47 + n * 0.02, t); fl.visible = s > 0.01; fl.scale.setScalar(Math.max(s, 0.001));
        const e = fl.userData.r; fl.rotation.set(e.x + S.py * 0.12 * idle + Math.sin(tm * 0.7 + n) * 0.04 * idle, e.y + S.px * 0.22 * idle, Math.sin(tm * 0.5 + n * 2) * 0.06 * idle + (1 - bl) * -0.9);
        if (fl.userData.eye) fl.userData.eye.scale.setScalar(bl);
        v.copy(heads[n]); v.y += fl.userData.s * (S.wide ? 2.12 : 2.1) + garden.position.y; place(names[n], v, smooth(5.56 + n * 0.04, 5.66 + n * 0.04, t) * (1 - smooth(5.82, 5.92, t)), 0, S.wide ? (S.H < 480 ? -34 : -46) : -40);
      });
    }

    /* signal rings, loose petals */
    rings.visible = sig > 0.01; if (rings.visible) { v.set(0, 1.03, 0).applyMatrix4(pen.matrixWorld); rings.position.copy(v); rings.position.z -= 1.5; rings.scale.setScalar(S.wide ? 0.85 : 0.6); rings.material.uniforms.o.value = sig * 0.8; }
    const dr = Math.max(P.drift(t), S.burst); drift.visible = dr > 0.01; mDrift.uniforms.o.value = dr; 

    /* draw */
    r.setRenderTarget(A); r.clear(); quad.material = mSky; r.render(qs, qc); r.render(flat, px); r.clearDepth(); r.render(world, cam);
    if (t < 1) r.render(flatTop, px);
    let src = A;
    if (gv) { sceneTex.value = A.texture; mCopy.uniforms.map.value = A.texture; pass(mCopy, B); r.setRenderTarget(B); r.render(over, cam); src = B; }
    mBright.uniforms.map.value = src.texture; pass(mBright, b1);
    for (const q of [1, 2.2]) { mBlur.uniforms.map.value = b1.texture; mBlur.uniforms.dir.value.set(q / b1.width, 0); pass(mBlur, b2); mBlur.uniforms.map.value = b2.texture; mBlur.uniforms.dir.value.set(0, q / b1.height); pass(mBlur, b1); }
    const z = mFinal.uniforms; z.map.value = src.texture; z.bl.value = b1.texture; z.time.value = tm; z.fade.value = P.fade(t); pass(mFinal, null);
  }
  // compile everything now so the first scroll doesn't hitch
  await rest(); resize(); [gA, gB].forEach((g) => { g.g.visible = g.over.visible = true; }); garden.visible = rings.visible = drift.visible = true;
  // programs are keyed by where they draw, so compile against the real targets or the first frame compiles them all again
  const pp = [], geo = quad.geometry, warm = (ms, to) => { const s = new Scene(); ms.forEach((m) => s.add(new Mesh(geo, m))); r.setRenderTarget(to); pp.push(r.compileAsync(s, qc)); };
  r.setRenderTarget(A); pp.push(r.compileAsync(world, cam), r.compileAsync(flat, px)); warm([mSky], A);
  r.setRenderTarget(B); pp.push(r.compileAsync(over, cam)); warm([mCopy, mBright, mBlur], B); warm([mFinal], null); await Promise.all(pp);
  return { render, resize, info: () => ({ dpr, calls: r.info.render }) };
}
