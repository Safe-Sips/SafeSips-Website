import Lenis from 'lenis';
import { S } from './state.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
let scene = null;
const redraw = () => scene?.redraw();

// ---- poster type: pick the width axis (and size) that makes each line fill the block
// (all text is measured in one go, off to the side, so the page is laid out only once)
const sizes = new Map();
function measure(texts) {
  const box = document.createElement('div'); box.ariaHidden = true; box.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;overflow:hidden;font:900 100px/1 Anybody;text-transform:uppercase;letter-spacing:-.012em;white-space:nowrap';
  const el = texts.filter((t) => !sizes.has(t)).map((t) => [t, [50, 100, 150].map((w) => { const s = document.createElement('span'); s.style.cssText = `transition:none!important;position:absolute;font-stretch:${w}%`; s.textContent = t; box.append(s); return s; })]);
  document.body.append(box); for (const [t, s] of el) sizes.set(t, s.map((e) => e.offsetWidth)); box.remove();
}
function fitAll() {
  const todo = $$('.fit').map((h) => [h, h.clientWidth, parseFloat(getComputedStyle(h).fontSize)]);
  measure($$('.fit .ln>span').map((s) => s.textContent));
  for (const [h, W, base] of todo) {
    if (!W) continue;
    for (const s of $$('.ln>span', h)) {
      const [a, b, c] = sizes.get(s.textContent), k = base / 100; let f = base, w;
      if (W < a * k) { f = (W / a) * 100; w = 50; } else if (W > c * k) { f = Math.min((W / c) * 100, base * 1.3); w = 150; } else { const n = W / k; w = n < b ? 50 + (50 * (n - a)) / (b - a) : 100 + (50 * (n - b)) / (c - b); }
      s.style.setProperty('--w', w.toFixed(1) + '%'); s.parentNode.style.fontSize = f.toFixed(1) + 'px';
    }
  }
}
const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.remove('arm'); seen.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
if (!S.calm) $$('.fit').forEach((h) => { if (h.closest('.hero')) return; h.classList.add('arm'); seen.observe(h); });
fitAll();
document.fonts.load('900 100px Anybody').then(() => { sizes.clear(); fitAll(); scene?.relayout(); });
let lw = innerWidth; addEventListener('resize', () => { if (innerWidth !== lw) { lw = innerWidth; fitAll(); } });

// ---- scrolling. Lenis keeps the page and the canvas in the same frame on wheel input.
const lenis = S.calm ? null : new Lenis({ lerp: 0.13, wheelMultiplier: 1 });
const burger = $('.burger'), menu = (v) => { root.classList.toggle('menu', v); burger.setAttribute('aria-expanded', v); burger.ariaLabel = v ? burger.dataset.close : burger.dataset.open; v ? lenis?.stop() : lenis?.start(); $('#main').inert = v; };
burger.onclick = () => menu(!root.classList.contains('menu'));
addEventListener('keydown', (e) => { if (e.key === 'Escape' && root.classList.contains('menu')) { menu(false); burger.focus(); } });
matchMedia('(min-width:921px)').addEventListener('change', (e) => e.matches && menu(false));
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]'); if (!a || e.metaKey || e.ctrlKey) return; const el = $(a.getAttribute('href')); if (!el) return;
  e.preventDefault(); menu(false); history.pushState(null, '', a.getAttribute('href'));
  const far = Math.abs(el.getBoundingClientRect().top) > innerHeight * 2.5;
  if (lenis) lenis.scrollTo(el, { duration: far ? 1.6 : 1, force: true, easing: (t) => 1 - (1 - t) ** 4 }); else el.scrollIntoView();
  el.tabIndex = -1; el.focus({ preventScroll: true });
});

const waves = $$('.wave').map((s) => ({ p: s.firstElementChild, sec: s.parentNode })), pins = { pen: $('#pen'), inside: $('#inside') }, caps = $$('.cap li'), links = $$('nav a[href^="#"]'), targets = links.map((a) => $(a.getAttribute('href')));
let lh = 0, ly = scrollY, vel = 0, wt = 0, step = -1, cur = -2;
function tick(now) {
  requestAnimationFrame(tick); lenis?.raf(now);
  const y = scrollY, H = innerHeight; if (y === ly && step >= 0 && Math.abs(vel) < 0.15 && H === lh) return; lh = H; vel += ((y - ly) - vel) * 0.12; const moved = y !== ly; ly = y;
  if (!S.calm && (Math.abs(vel) > 0.15 || moved)) {
    wt += 0.045; const a = Math.max(-1.4, Math.min(1.4, vel / 26));
    for (const w of waves) { const t = w.sec.getBoundingClientRect().top; if (t < -90 || t > H + 90) continue; const c = 46, d = 24 + a * 22, e = Math.sin(wt) * 16 * Math.min(1, Math.abs(a) * 2); w.p.setAttribute('d', `M0 80V${c + e}C200 ${c - d + e} 400 ${c - d - e} 600 ${c - e}S1000 ${c + d - e} 1200 ${c + e}V80Z`); }
  }
  const pr = (el) => { const r = el.getBoundingClientRect(); return -r.top / (r.height - H); };
  pins.pen.classList.toggle('two', pr(pins.pen) > 0.5);
  const q = pr(pins.inside), n = q < 0.30 ? 0 : q < 0.50 ? 1 : q < 0.70 ? 2 : 3; if (n !== step) { step = n; caps.forEach((c, i) => c.classList.toggle('on', i === n)); }
  let k = -1; targets.forEach((t, i) => { if (t.getBoundingClientRect().top < H * 0.5) k = i; }); if (k !== cur) { cur = k; links.forEach((a, i) => (i === k ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))); }
}
requestAnimationFrame(tick);

// ---- the glasses
const guess = $('#guess'), gl = $$('.glass');
gl.forEach((b, i) => {
  b.onpointerenter = b.onfocus = () => { S.hover = i; redraw(); }; b.onpointerleave = b.onblur = () => { S.hover = -1; redraw(); };
  b.onclick = () => { if (S.guess >= 0) return; S.guess = i; guess.classList.add('told'); gl.forEach((g, j) => { g.setAttribute('aria-pressed', j === i); g.setAttribute('aria-disabled', 'true'); }); $('.q', guess).hidden = true; const a = $('.a', guess); a.hidden = false; fitAll(); const h = $('.fit', a); h.focus({ preventScroll: true }); setTimeout(() => h.classList.remove('arm'), 30); scene?.relayout(); redraw(); };
});

// ---- drinks: both pickers stay in step
$$('[data-drink]').forEach((r) => (r.onchange = () => { S.drink = r.value; $$('[data-drink]').forEach((o) => (o.checked = o.value === r.value)); S.sound?.pop(); redraw(); }));

// ---- flat / bump
const rt = $('.rt'); $$('[data-read]').forEach((b) => (b.onclick = () => { S.read = +b.dataset.read; $$('[data-read]').forEach((o) => o.setAttribute('aria-pressed', o === b)); rt.textContent = S.read ? rt.dataset.bump : rt.dataset.flat; redraw(); }));

// ---- phone
const tell = $('.tell'); tell.onclick = () => { if (tell.ariaDisabled === 'true') return; tell.ariaDisabled = 'true'; tell.firstElementChild.textContent = tell.dataset.sent; $('.chat').classList.add('on'); S.sound?.pop(); };

// ---- help tabs
const tabs = $$('[role=tab]'), pick = (i, f) => { tabs.forEach((t, j) => { t.setAttribute('aria-selected', i === j); t.tabIndex = i === j ? 0 : -1; $('#' + t.getAttribute('aria-controls')).hidden = i !== j; }); if (f) tabs[i].focus(); };
tabs.forEach((t, i) => { t.onclick = () => pick(i); t.onkeydown = (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); pick(1 - i, true); } }; });

// ---- waiting list
const ENDPOINT = 'https://script.google.com/macros/s/AKfycbxEGsTfaIwHhpXDzZbQpZ8_Ww67zPRc3GaCGopwR6NB4LyEA2Mq0Zqdr6KbIRmd5m8a/exec';
const form = $('.join form'), em = form.email, er = $('#er'), btn = $('.btn', form), lab = btn.firstElementChild, txt = lab.textContent;
const fail = (m) => { er.textContent = m; };
em.oninput = () => { if (em.ariaInvalid) { em.removeAttribute('aria-invalid'); er.textContent = ''; } };
form.onsubmit = async (e) => {
  e.preventDefault(); if (btn.disabled) return; er.textContent = '';
  const email = em.value.trim(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { em.setAttribute('aria-invalid', 'true'); fail(form.dataset.bad); em.focus(); return; }
  btn.disabled = true; lab.textContent = form.dataset.busy;
  try {
    // text/plain avoids a CORS preflight, which Apps Script can't answer
    const r = await fetch(ENDPOINT, { method: 'POST', body: JSON.stringify({ email, name: form.name.value.trim(), company: form.company.value, source: 'safesips.org/' + form.dataset.lang }), signal: AbortSignal.timeout(20000) });
    const d = await r.json(); if (!d.ok) throw new Error(d.error);
    const done = $('.done'); if (d.alreadySubscribed) { $('strong', done).textContent = form.dataset.dup; done.lastElementChild.hidden = true; } else if (d.emailSent === false) done.lastElementChild.hidden = true;
    form.hidden = true; done.hidden = false; done.focus({ preventScroll: true }); S.joined = true; redraw();
  } catch { fail(form.dataset.fail); btn.disabled = false; lab.textContent = txt; }
};

// ---- sound
const snd = $('.snd');
if (window.AudioContext) { snd.hidden = false; let box; snd.onclick = async () => { const on = snd.getAttribute('aria-pressed') !== 'true'; snd.setAttribute('aria-pressed', on); snd.ariaLabel = on ? snd.dataset.off : snd.dataset.on; if (on && !box) box = (await import('./sound.js')).sound(); box?.on(on); S.sound = on ? box : null; if (on) box.clink(); }; }

// ---- 3D, once the page itself is up
const boot = async () => { try { await document.fonts.ready; const { start } = await import('./gl/index.js'); scene = await start($('#gl')); if (location.hostname === 'localhost') window.__line = scene; } catch (e) { root.classList.add('nogl'); console.info('3D off:', e.message); } };
requestAnimationFrame(() => setTimeout(boot, 0));
