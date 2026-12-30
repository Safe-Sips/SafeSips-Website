import { CH, chapterAt, tToScroll, scrollToT, TOTAL, clamp, smooth, lerp } from './timeline.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const film = $('#film'), stage = $('#stage'), top = $('#top'), phone = $('#phone');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const copy = JSON.parse($('#copy').textContent);

/* ── shared state: the scroll position is the clock ── */
export const S = {
  t: 0, target: 0, vel: 0, time: 0, px: 0, py: 0, spin: 0, spinV: 0, drag: false,
  chosen: -1, burst: 0, calm: calm.matches, W: 1, H: 1, wide: true, chapters: [],
};
const chs = $$('.ch').map((el, i) => ({ el, i, id: el.dataset.ch, o: i ? 0 : 1, y: 0 }));
S.chapters = chs;

let filmTop = 0, unit = 1, current = -1, visible = true, gl = null;
const hud = $('.hud'), clock = $('#clock'), go = $('#go'), pick = $('#pick');

function measure() {
  S.W = stage.clientWidth; S.H = stage.clientHeight; S.wide = S.W > S.H;
  filmTop = film.offsetTop; unit = (film.offsetHeight - S.H) / TOTAL;
  gl?.resize();
}
const holdAt = (i) => i + (i === 3 ? 0.7 : CH[i].rest);
const readScroll = () => clamp(scrollToT((scrollY - filmTop) / unit), 0, CH.length - 0.001);

/* ── per-frame DOM ── */
function dom() {
  const t = S.t;
  for (const c of chs) {
    const f = t - c.i;
    const a = c.i ? smooth(-0.1, 0.1, f) : 1;
    const b = c.i < CH.length - 1 ? smooth(0.84, 0.97, f) : 0;
    c.o = a * (1 - b); c.y = S.calm ? 0 : (1 - a) * 70 - b * 70;
    const near = c.o > 0.001;
    if (near !== c.near) { c.near = near; if (!near) c.el.style.setProperty('--o', 0); }
    if (near) { c.el.style.setProperty('--o', c.o.toFixed(3)); c.el.style.setProperty('--y', c.y.toFixed(1)); }
  }
  const now = chapterAt(t + 0.03);
  if (now !== current) {
    current = now;
    chs.forEach((c) => c.el.classList.toggle('on', c.i === now));
    const k = CH[now];
    for (const [v, x] of [['--ink', k.ink], ['--btn', k.btn[0]], ['--btnink', k.btn[1]], ['--sky0', k.sky[0]], ['--sky1', k.sky[2]]]) root.style.setProperty(v, x);
    $('meta[name=theme-color]').content = k.sky[0];
    $$('#links a').forEach((a) => a.toggleAttribute('aria-current', $(a.hash) === chs[now].el));
  }
  // clock
  const f = t - now, i = Math.floor(t), m = Math.round(lerp(CH[i].min, CH[Math.min(i + 1, CH.length - 1)].min, smooth(0.78, 1, t - i)));
  const s = String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  if (clock.textContent !== s) clock.textContent = s;
  go.classList.toggle('off', t > 0.12);
  hud.classList.toggle('end', t > 8.2);

  // glasses: after a pick, or once you scroll on, the answer shows
  const g = t - 3;
  if (g < 0 || g > 1.1) S.chosen = -1;
  pick.classList.toggle('done', S.chosen >= 0 || g > 0.52);

  // phone spans two chapters
  const po = smooth(5.98, 6.2, t) * (1 - smooth(7.84, 7.96, t));
  phone.classList.toggle('near', po > 0.001);
  if (po <= 0.001) phone.style.setProperty('--o', 0);
  if (po > 0.001) {
    phone.style.setProperty('--o', po.toFixed(3));
    phone.style.setProperty('--y', (S.calm ? 0 : (1 - smooth(5.98, 6.3, t)) * 160 - smooth(7.8, 8, t) * 120).toFixed(1));
    phone.style.setProperty('--ry', (-13 + S.px * 7 + smooth(6.8, 7.2, t) * 8).toFixed(2) + 'deg');
    phone.style.setProperty('--rz', (3 - smooth(6.8, 7.2, t) * 5).toFixed(2) + 'deg');
    const scr = t > 6.95 ? 'map' : 'lock';
    if (phone.dataset.screen !== scr) phone.dataset.screen = scr;
    if (t > 6.6) phone.classList.add('told'); else if (t < 6.05) phone.classList.remove('told');
  }
  // the pocket rises for the pen
  chs[8].el.style.setProperty('--py', (S.calm ? 0 : (1 - smooth(8.02, 8.45, t)) * S.H * 0.6).toFixed(1));
}

let last = 0, raf = 0;
function frame(ms) {
  raf = visible && !document.hidden ? requestAnimationFrame(frame) : 0;
  const dt = Math.min((ms - last) / 1000, 0.05) || 0.016; last = ms;
  S.time += dt;
  S.target = readScroll();
  if (S.calm) S.target = holdAt(Math.floor(S.target)); // hold each chapter's settled pose
  const before = S.t;
  S.t = S.calm ? S.target : lerp(S.target, S.t, Math.exp(-dt * 9));
  if (Math.abs(S.t - S.target) < 0.0002) S.t = S.target;
  S.vel = (S.t - before) / dt;
  if (!S.drag) { S.spin += S.spinV * dt; S.spinV *= Math.exp(-dt * 2.2); }
  S.burst = Math.max(0, S.burst - dt * 0.35);
  dom();
  gl?.render(dt);
  audio?.update(S);
}
const wake = () => { if (!raf && visible && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } };

/* ── jumping between chapters is a cut, not a fast-forward ── */
function jump(id, push) {
  const el = id && document.getElementById(id);
  if (!el) return false;
  const c = chs.find((x) => x.el === el);
  if (!c) { el.scrollIntoView({ behavior: S.calm || !push ? 'auto' : 'smooth' }); }
  else {
    const y = filmTop + tToScroll(c.i + CH[c.i].rest) * unit;
    stage.classList.add('cut');
    setTimeout(() => {
      scrollTo({ top: y, behavior: 'instant' }); S.t = S.target = readScroll(); wake();
      requestAnimationFrame(() => requestAnimationFrame(() => stage.classList.remove('cut')));
    }, push && !S.calm ? 170 : 0);
  }
  if (push) history.pushState(null, '', '#' + id);
  return true;
}
addEventListener('click', (e) => {
  const a = e.target.closest?.('a[href^="#"]');
  if (!a || e.metaKey || e.ctrlKey) return;
  menu(false);
  if (jump(a.hash.slice(1), true)) {
    e.preventDefault();
    if (a.hash === '#waitlist' && matchMedia('(hover:hover)').matches) setTimeout(() => $('#wl-email').focus({ preventScroll: true }), 420);
  }
});
addEventListener('popstate', () => jump(location.hash.slice(1) || 'hero'));
// keyboard focus landing in a chapter brings that chapter up
stage.addEventListener('focusin', (e) => {
  const c = chs.find((x) => x.el.contains(e.target)) || (phone.contains(e.target) && chs[6]);
  if (c && chapterAt(S.target) !== c.i && !(c.i === 6 && phone.contains(e.target) && S.t > 5.95 && S.t < 7)) jump(c.el.id);
});

/* ── header ── */
const burger = $('#burger');
function menu(open) { root.classList.toggle('menu', open); burger.setAttribute('aria-expanded', open); }
burger.addEventListener('click', () => menu(!root.classList.contains('menu')));
addEventListener('keydown', (e) => { if (e.key === 'Escape' && root.classList.contains('menu')) { menu(false); burger.focus(); } });
let ly = 0;
addEventListener('scroll', () => {
  const y = scrollY, out = y > filmTop + film.offsetHeight - 80;
  if (Math.abs(y - ly) > 6) { top.classList.toggle('off', out && y > ly); ly = y; }
  top.classList.toggle('solid', out);
  if (out) { root.style.setProperty('--ink', '#001F3F'); root.style.setProperty('--btn', '#001F3F'); root.style.setProperty('--btnink', '#fff'); current = -1; }
  wake();
}, { passive: true });

/* ── playing with the scene ── */
addEventListener('pointermove', (e) => { S.px = (e.clientX / innerWidth) * 2 - 1; S.py = (e.clientY / innerHeight) * 2 - 1; }, { passive: true });
const penEl = chs[1].el; let dx = 0;
penEl.style.touchAction = 'pan-y'; penEl.style.cursor = 'grab';
penEl.addEventListener('pointerdown', (e) => { S.drag = true; dx = e.clientX; penEl.setPointerCapture(e.pointerId); penEl.style.cursor = 'grabbing'; });
penEl.addEventListener('pointermove', (e) => { if (!S.drag) return; const d = (e.clientX - dx) * 0.011; dx = e.clientX; S.spin += d; S.spinV = d * 60; });
for (const ev of ['pointerup', 'pointercancel']) penEl.addEventListener(ev, () => { S.drag = false; penEl.style.cursor = 'grab'; });
$$('#pick [data-g]').forEach((b) => b.addEventListener('click', () => { S.chosen = +b.dataset.g; }));
$('#tell').addEventListener('click', () => phone.classList.add('told'));

/* ── sound: made in the browser, off until asked for ── */
let audio = null;
const sound = $('#sound');
sound.addEventListener('click', async () => {
  const on = sound.getAttribute('aria-pressed') !== 'true';
  sound.setAttribute('aria-pressed', on); sound.setAttribute('aria-label', on ? sound.dataset.off : sound.dataset.on);
  if (!audio && on) audio = (await import('./audio.js')).start();
  audio?.toggle(on);
});

/* ── help tabs ── */
const tabs = $$('[role=tab]');
const tab = (i, focus) => tabs.forEach((x, j) => { const on = i === j; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; $('#p' + j).hidden = !on; if (on && focus) x.focus(); });
tabs.forEach((x, i) => { x.addEventListener('click', () => tab(i)); x.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') tab(1 - i, true); }); });
tab(0);

/* ── waitlist (Google Apps Script, see waitlist.apps-script.gs) ── */
const ENDPOINT = 'https://script.google.com/macros/s/AKfycbxEGsTfaIwHhpXDzZbQpZ8_Ww67zPRc3GaCGopwR6NB4LyEA2Mq0Zqdr6KbIRmd5m8a/exec';
const form = $('#wl'), email = $('#wl-email'), msg = $('#wl-msg'), send = $('button', form);
email.addEventListener('input', () => { email.removeAttribute('aria-invalid'); msg.textContent = ''; });
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const v = email.value.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { email.setAttribute('aria-invalid', 'true'); msg.textContent = copy.bad; email.focus(); return; }
  if (form.botcheck.value) { msg.textContent = copy.ok; return; }
  send.disabled = true; send.textContent = copy.sending; msg.textContent = '';
  try {
    // no custom headers, so the browser sends it without a CORS preflight
    const r = await fetch(ENDPOINT, { method: 'POST', body: JSON.stringify({ email: v, name: form.elements.name.value.trim(), source: 'safesips-website/' + copy.lang, botcheck: '' }) });
    const d = r.ok ? await r.json() : null;
    if (d?.ok) { msg.textContent = d.alreadySubscribed ? copy.dup : d.emailSent === false ? copy.okSlow : copy.ok; form.reset(); S.burst = 1; }
    else msg.textContent = copy.fail;
  } catch { msg.textContent = copy.offline; }
  send.disabled = false; send.textContent = copy.submit;
});

/* ── start ── */
measure();
new ResizeObserver(measure).observe(stage);
new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake(); }, { rootMargin: '10% 0px' }).observe(film);
document.addEventListener('visibilitychange', wake);
calm.addEventListener('change', () => { S.calm = calm.matches; });
S.t = readScroll();
if (location.hash) jump(location.hash.slice(1));
wake();

const idle = window.requestIdleCallback || ((f) => setTimeout(f, 60));
idle(async () => {
  try {
    const [{ start }] = await Promise.all([import('./gl.js'), document.fonts.load('100px Bebas', 'Aș'), document.fonts.ready]);
    gl = await start($('#gl'), S);
    measure(); gl.render(0.016); root.classList.add('gl'); wake();
  } catch (err) { root.classList.add('no-gl'); console.info('3D scene unavailable, showing the plain version.', err); }
});
