// The pen, built from code: matte black, dark clip, small window, pink light ring.
// Axis is Y, tip down. Every part knows where it goes when the pen comes apart.
import {
  Group, Mesh, LatheGeometry, CylinderGeometry, Vector2, MeshPhysicalMaterial, MeshStandardMaterial, DoubleSide,
  CanvasTexture, SRGBColorSpace, BoxGeometry, Shape, ExtrudeGeometry, SphereGeometry, TorusGeometry,
} from 'three';

const V = (x, y) => new Vector2(x, y);
const R = 0.4, WIN = 1.7; // barrel radius, window angle
const canvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t; };

export function makePen() {
  const pen = new Group();
  const black = new MeshPhysicalMaterial({ color: 0x0c0d11, roughness: 0.46, metalness: 0.15, clearcoat: 0.35, clearcoatRoughness: 0.38 });
  const inner = new MeshStandardMaterial({ color: 0x050608, roughness: 0.8, side: DoubleSide });
  const metal = new MeshStandardMaterial({ color: 0x6b7078, roughness: 0.24, metalness: 1 });
  const dark = new MeshStandardMaterial({ color: 0x23262d, roughness: 0.3, metalness: 1 });
  const led = new MeshStandardMaterial({ color: 0x3a0420, emissive: 0xff1493, emissiveIntensity: 1.5, roughness: 0.3 });
  const parts = [];
  const part = (center, len) => { const g = new Group(); pen.add(g); parts.push({ g, center, len }); return g; };
  const lathe = (pts, m, seg = 72) => new Mesh(new LatheGeometry(pts, seg), m);

  /* upper barrel, cap line, button, clip */
  const up = part(2.75, 3.3);
  up.add(lathe([V(0.33, 1.1), V(R, 1.1), V(R, 3.28), V(R - 0.018, 3.3), V(R - 0.018, 3.33), V(R, 3.35), V(R, 4.0), V(R - 0.02, 4.09), V(R - 0.07, 4.14), V(0.21, 4.15), V(0.21, 4.3), V(0.19, 4.35), V(0.15, 4.37), V(0, 4.38)], black));
  up.add(lathe([V(0.33, 1.1), V(0.33, 3.9)], inner, 40));
  const s = new Shape(); // side profile of the clip: out from the cap, down, and a small bump at the end
  s.moveTo(0.3, 3.92); s.lineTo(0.55, 3.92); s.quadraticCurveTo(0.62, 3.92, 0.62, 3.84); s.lineTo(0.585, 1.95); s.quadraticCurveTo(0.58, 1.84, 0.5, 1.86); s.quadraticCurveTo(0.45, 1.9, 0.5, 2.05); s.lineTo(0.54, 2.15); s.lineTo(0.565, 3.78); s.lineTo(0.3, 3.78); s.closePath();
  const clipG = new ExtrudeGeometry(s, { depth: 0.15, bevelEnabled: true, bevelSize: 0.016, bevelThickness: 0.016, bevelSegments: 3, curveSegments: 10 });
  clipG.translate(0, 0, -0.075);
  const clip = new Mesh(clipG, dark); clip.rotation.y = -0.62; up.add(clip);
  const word = canvas(1024, 160, (g, w, h) => { g.font = '132px Bebas, Impact, sans-serif'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; if ('letterSpacing' in g) g.letterSpacing = '26px'; g.fillText('SAFESIPS', w / 2, h / 2 + 8); });
  word.center.set(0.5, 0.5); word.rotation = Math.PI / 2;
  const arc = 0.62, label = new Mesh(new CylinderGeometry(R + 0.003, R + 0.003, 1.62, 24, 1, true, Math.PI * 0.12 - arc / 2, arc), new MeshStandardMaterial({ color: 0x9aa3b5, map: word, transparent: true, roughness: 0.4, metalness: 0.4 }));
  label.position.y = 2.2; up.add(label);

  /* battery and board */
  const bat = part(2.2, 2.0);
  const cell = lathe([V(0, 1.75), V(0.27, 1.75), V(0.285, 1.77), V(0.285, 3.02), V(0.27, 3.04), V(0.1, 3.04), V(0.1, 3.1), V(0, 3.1)], new MeshPhysicalMaterial({ color: 0x0d55c4, roughness: 0.34, clearcoat: 0.6 }), 48); bat.add(cell);
  for (const y of [1.8, 2.98]) { const b = new Mesh(new CylinderGeometry(0.288, 0.288, 0.07, 48), metal); b.position.y = y; bat.add(b); }
  const pcb = canvas(256, 512, (g, w, h) => {
    g.fillStyle = '#082a5c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#D4AF37'; g.lineWidth = 5; g.lineJoin = 'round';
    for (let i = 0; i < 7; i++) { const x = 26 + i * 34; g.beginPath(); g.moveTo(x, h); g.lineTo(x, 330 + (i % 3) * 26); g.lineTo(x + (i % 2 ? 24 : -14), 280); g.lineTo(x + (i % 2 ? 24 : -14), 60 + i * 12); g.stroke(); g.beginPath(); g.arc(x + (i % 2 ? 24 : -14), 60 + i * 12, 7, 0, 7); g.stroke(); }
    g.fillStyle = '#D4AF37'; for (let i = 0; i < 9; i++) g.fillRect(16 + i * 26, h - 34, 15, 34);
  });
  const board = new Mesh(new BoxGeometry(0.5, 0.62, 0.05), [0, 0, 0, 0, 1, 1].map((k) => (k ? new MeshStandardMaterial({ map: pcb, roughness: 0.42, metalness: 0.35 }) : metal)));
  board.position.y = 1.42; bat.add(board);
  const chip = new Mesh(new BoxGeometry(0.2, 0.2, 0.07), new MeshStandardMaterial({ color: 0x101216, roughness: 0.35 })); chip.position.set(0.03, 1.47, 0.05); bat.add(chip);
  const can = new Mesh(new BoxGeometry(0.13, 0.1, 0.07), metal); can.position.set(-0.12, 1.24, 0.05); bat.add(can);

  /* light ring */
  const ring = part(1.03, 0.16);
  ring.add(lathe([V(0.32, 0.96), V(R + 0.004, 0.96), V(R + 0.012, 0.98), V(R + 0.012, 1.08), V(R + 0.004, 1.1), V(0.32, 1.1), V(0.32, 0.96)], led));

  /* optical sensor: three little eyes */
  const sen = part(0.78, 0.3);
  sen.add(lathe([V(0, 0.68), V(0.29, 0.68), V(0.3, 0.7), V(0.3, 0.9), V(0.28, 0.92), V(0, 0.92)], dark, 48));
  const gold = new MeshStandardMaterial({ color: 0xe0b83e, metalness: 1, roughness: 0.25 });
  const COL = [0xffb52e, 0x2f9dff, 0xff2fa6];
  COL.forEach((c, i) => { const a = (i - 1) * 0.62; for (const [m, z] of [[new Mesh(new TorusGeometry(0.062, 0.014, 10, 28), gold), 0.3], [new Mesh(new SphereGeometry(0.052, 20, 14), new MeshStandardMaterial({ color: 0x0a0c12, emissive: c, emissiveIntensity: 0.9, roughness: 0.08 })), 0.285]]) { m.position.set(Math.sin(a) * z, 0.8, Math.cos(a) * z); m.rotation.y = a; sen.add(m); } });

  /* cartridge: one inlet, three channels */
  const channels = (lit) => canvas(1024, 1024, (g, w, h) => {
    g.fillStyle = lit ? '#000' : '#e9eef7'; g.fillRect(0, 0, w, h);
    g.lineCap = 'round'; g.lineJoin = 'round';
    const cx = w / 2, gap = 74, cs = ['#ffb21f', '#1f94ff', '#ff1f9c'];
    cs.forEach((c, i) => {
      const x = cx + (i - 1) * gap;
      const path = () => { g.beginPath(); g.moveTo(cx, h); g.lineTo(cx, h * 0.86); g.bezierCurveTo(cx, h * 0.78, x, h * 0.82, x, h * 0.72); g.lineTo(x, h * 0.12); };
      if (!lit) { path(); g.lineWidth = 40; g.strokeStyle = '#b9c5d9'; g.stroke(); }
      path(); g.lineWidth = lit ? 24 : 28; g.strokeStyle = lit ? c : '#22304a'; g.stroke();
      g.beginPath(); g.arc(x, h * 0.12, lit ? 24 : 31, 0, 7); g.fillStyle = lit ? c : '#22304a'; g.fill();
    });
  });
  const cartM = new MeshPhysicalMaterial({ map: channels(false), emissiveMap: channels(true), emissive: 0xffffff, emissiveIntensity: 1, roughness: 0.22, clearcoat: 0.8 });
  const cart = part(-0.62, 2.4);
  const tube = new Mesh(new CylinderGeometry(0.3, 0.3, 2.2, 56, 1, true, Math.PI), cartM); tube.position.y = -0.6; cart.add(tube);
  const cap = new MeshPhysicalMaterial({ color: 0xf5f7fb, roughness: 0.3 });
  for (const [y, hh] of [[0.55, 0.12], [-1.76, 0.12]]) { const m = new Mesh(new CylinderGeometry(0.315, 0.315, hh, 48), cap); m.position.y = y; cart.add(m); }
  const seal = new Mesh(new CylinderGeometry(0.319, 0.319, 0.06, 48), new MeshStandardMaterial({ color: 0xff1493, roughness: 0.4 })); seal.position.y = -1.62; cart.add(seal);

  /* lower barrel with the window cut out */
  const low = part(-0.98, 3.86);
  const rest = Math.PI * 2 - WIN;
  low.add(lathe([V(0.33, 0.5), V(R, 0.5), V(R, 0.96), V(0.33, 0.96)], black));
  const shell = (r, m) => { const x = new Mesh(new CylinderGeometry(r, r, 2.1, 60, 1, true, WIN / 2, rest), m); x.position.y = -0.55; low.add(x); };
  shell(R, black); shell(0.335, inner);
  for (const k of [-1, 1]) { const e = new Mesh(new BoxGeometry(0.066, 2.1, 0.004), black); const a = k * WIN / 2; e.position.set(Math.sin(a) * 0.367, -0.55, Math.cos(a) * 0.367); e.rotation.y = a - Math.PI / 2; low.add(e); }
  const grip = [V(0.33, -1.6), V(R, -1.6), V(R, -1.86)]; for (let y = -1.9; y > -2.68; y -= 0.085) grip.push(V(R, y), V(R - 0.018, y - 0.018), V(R - 0.018, y - 0.036), V(R, y - 0.05)); grip.push(V(R, -2.8), V(R - 0.02, -2.86), V(0.3, -2.86));
  low.add(lathe(grip, black));
  const pane = new Mesh(new CylinderGeometry(R - 0.004, R - 0.004, 2.1, 30, 1, true, -WIN / 2, WIN), new MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.13, roughness: 0.03, metalness: 0, envMapIntensity: 3, depthWrite: false }));
  pane.position.y = -0.55; pane.renderOrder = 3; low.add(pane);

  /* tip */
  const tip = part(-3.6, 1.5);
  tip.add(lathe([V(0.3, -2.86), V(0.368, -2.87), V(0.372, -2.93), V(0.35, -3.0), V(0.315, -3.12), V(0.31, -3.15), V(0.318, -3.17), V(0.2, -3.78), V(0.196, -3.8), V(0.2, -3.82), V(0.1, -4.2), V(0.075, -4.26), V(0, -4.28)], metal));
  const wick = new Mesh(new CylinderGeometry(0.06, 0.04, 0.16, 20), new MeshStandardMaterial({ color: 0xffc3e2, roughness: 0.9 })); wick.position.y = -4.31; tip.add(wick);

  // exploded layout: lay the parts end to end with even gaps, centred
  const order = [up, bat, ring, sen, cart, low, tip].map((g) => parts.find((p) => p.g === g)), gapE = 0.3;
  const total = order.reduce((n, p) => n + p.len, 0) + gapE * (order.length - 1);
  let y = total / 2; for (const p of order) { p.to = y - p.len / 2 - p.center; p.mid = y - p.len / 2; y -= p.len + gapE; }
  pen.userData = {
    total, labels: [bat, ring, sen, cart, tip].map((g) => parts.find((p) => p.g === g)),
    set(e, light, cartGlow) { for (const p of parts) p.g.position.y = p.to * e; led.emissiveIntensity = light; cartM.emissiveIntensity = cartGlow; },
  };
  return pen;
}
