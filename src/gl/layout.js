// Measures the real page, in page pixels (y down). Everything in 3D is placed from this.
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export function layout() {
  const sy = scrollY, W = document.documentElement.clientWidth, H = Math.round(parseFloat(document.documentElement.style.getPropertyValue('--vh')) * 100) || innerHeight; // steady while a phone's address bar comes and goes
  const R = (q) => { const b = (typeof q === 'string' ? document.querySelector(q) : q).getBoundingClientRect(); return { x: b.left, y: b.top + sy, w: b.width, h: b.height, r: b.right, b: b.bottom + sy, cx: b.left + b.width / 2, cy: b.top + sy + b.height / 2 }; };
  const sec = {}; for (const e of document.querySelectorAll('.sec')) sec[e.id] = R(e);
  // the free band above each section: from where the text before it ends to where its own begins
  const gap = {}; let end = 0; for (const e of document.querySelectorAll('.sec')) { const k = [...e.children].filter((x) => !x.classList.contains('wave') && x.offsetHeight).map(R); gap[e.id] = [end, Math.min(...k.map((q) => q.y))]; end = Math.max(...k.map((q) => q.b)); }
  // the tube's radius: about a third of the gutter (--g), so it runs down the side with air left and right
  return { W, H, sec, gap, words: [...document.querySelectorAll('.word')].map(R), mobile: W <= 920, r: clamp(Math.min(W * 0.011, H * 0.02), 6.6, 18), g: parseFloat(getComputedStyle(document.querySelector('.hero')).paddingLeft), text: R('.hero-t'), pill: R('.glass:last-child>span'), shot: R('.shot'), pen: R('.pn-t'), phoneText: R('.ph-t'), phone: R('.phone'), map: R('.map'), mock: R('.ap'), appText: R('.ap-t'), appList: R('.ap-l'), join: R('.jn-l'), glass: R('.last img:nth-child(3)'), doc: document.documentElement.scrollHeight };
}
