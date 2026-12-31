const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
let scene = null;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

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
if (!calm) $$('.fit').forEach((h) => { if (h.closest('.hero')) return; h.classList.add('arm'); seen.observe(h); });
fitAll();

// ---- switching language keeps your place: which section, and how far into it (the texts differ in length)
const parts = $$('main>section,.foot'), EYE = 0.3; let place = null;
try { place = JSON.parse(sessionStorage.place || 'null'); sessionStorage.removeItem('place'); } catch {}
const goBack = () => { if (!place) return; const e = parts[place[0]], y = place[1] === 'end' ? root.scrollHeight : e.offsetTop + e.offsetHeight * place[1] - innerHeight * EYE; scrollTo({ top: y, behavior: 'instant' }); };
for (const t of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(t, () => { place = null; }, { once: true, passive: true });
$$('a[hreflang]').forEach((a) => a.addEventListener('click', () => {
  if (scrollY < 10) return; const y = scrollY + innerHeight * EYE, i = parts.findLastIndex((e) => e.offsetTop <= y), e = parts[i];
  const p = scrollY + innerHeight >= root.scrollHeight - 4 ? [i, 'end'] : [i, (y - e.offsetTop) / e.offsetHeight];
  try { sessionStorage.place = JSON.stringify(p); } catch {}
}));
goBack();
document.fonts.load('900 100px Anybody').then(() => { sizes.clear(); fitAll(); goBack(); root.classList.remove('mv'); scene?.relayout(); }).finally(() => root.classList.add('ft'));
let lw = root.clientWidth; addEventListener('resize', () => { if (root.clientWidth !== lw) { lw = root.clientWidth; fitAll(); } });

// ---- menu and navigation (scrolling itself is left to the browser)
const burger = $('.burger'), menu = (v) => { root.classList.toggle('menu', v); burger.setAttribute('aria-expanded', v); burger.ariaLabel = v ? burger.dataset.close : burger.dataset.open; $('#main').inert = v; };
burger.onclick = () => menu(!root.classList.contains('menu'));
addEventListener('keydown', (e) => { if (e.key === 'Escape' && root.classList.contains('menu')) { menu(false); burger.focus(); } });
matchMedia('(min-width:921px)').addEventListener('change', (e) => e.matches && menu(false));
document.addEventListener('click', (e) => { if (root.classList.contains('menu') && e.target.closest('a[href^="#"]')) menu(false); });

// One pill per group. It rests on the current item and slides to whichever one you point at or tab to.
function slider(box, items, resting) {
  const pill = document.createElement('i'); pill.className = 'pill'; pill.ariaHidden = 'true'; (box.tagName === 'UL' ? box.appendChild(document.createElement('li')) : box).append(pill); if (box.tagName === 'UL') pill.parentNode.className = 'pl';
  let over = null, shown = false;
  const slide = () => {
    const a = over || resting(); items.forEach((l) => l.classList.toggle('at', l === a));
    if (a && a.offsetWidth) { if (!shown) pill.style.transition = 'opacity .25s'; pill.style.width = a.offsetWidth + 'px'; pill.style.height = a.offsetHeight + 'px'; pill.style.transform = `translate(${a.offsetLeft}px,${a.offsetTop}px)`; if (!shown) { pill.offsetWidth; pill.style.transition = ''; } }
    pill.style.opacity = a ? 1 : 0; shown = !!a;
  };
  const to = (a) => { over = a; slide(); };
  items.forEach((a) => { a.addEventListener('pointerenter', (e) => e.pointerType !== 'touch' && to(a)); a.addEventListener('focus', () => a.matches(':focus-visible') && to(a)); a.addEventListener('blur', () => to(null)); });
  box.addEventListener('pointerleave', () => to(null)); addEventListener('resize', slide); document.fonts.ready.then(slide); slide(); return slide;
}
const links = $$('nav a[href^="#"]'), owner = { phone: 'pen' }, help = $('.help'); let now = null; // the phone belongs to the pen
const slide = slider($('nav ul'), links, () => now); slider($('.top-r'), [help, $('.lang')], () => help);
const here = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { const id = owner[e.target.id] || e.target.id; now = links.find((l) => l.hash === '#' + id) || null; } links.forEach((l) => (l === now ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current'))); slide(); }, { rootMargin: '-50% 0px -50% 0px' });
$$('main>section').forEach((s) => here.observe(s));

// ---- the three glasses. It is never the one you pick, except one time in a hundred.
const guess = $('#guess'), gl = $$('.glass'), ask = $('.q', guess), answer = $('.a', guess), why = $('.why'); let tries = 0;
const label = (g, k) => { const s = $('span', g); s.textContent = s.dataset[k]; };
gl.forEach((b, i) => (b.onclick = () => {
  if (guess.classList.contains('told')) return;
  const win = Math.random() < 0.01, it = win ? i : (i + 1 + Math.floor(Math.random() * 2)) % 3; tries++;
  guess.classList.add('told');
  gl.forEach((g, j) => { g.classList.toggle('was', j === it); g.classList.toggle('mine', j === i); g.setAttribute('aria-disabled', 'true'); label(g, j === it ? 'was' : j === i ? 'pick' : 'o'); });
  $$('.fit .ln>span', answer).forEach((s, k) => { s.textContent = (win ? why.dataset.win : gl[it].dataset.a).split('|')[k]; }); why.textContent = win ? why.dataset.pw : tries > 1 ? why.dataset.p2 : why.dataset.p; if (win) tries = 0;
  ask.hidden = true; answer.hidden = false; fitAll(); const h = $('.fit', answer); h.focus({ preventScroll: true }); setTimeout(() => h.classList.remove('arm'), 30);
}));
$('.again').onclick = () => { guess.classList.remove('told'); gl.forEach((g) => { g.classList.remove('was', 'mine'); g.removeAttribute('aria-disabled'); label(g, 'o'); }); answer.hidden = true; ask.hidden = false; fitAll(); gl[0].focus({ preventScroll: true }); };

// ---- the drink sets things off: the alert when it reaches the phone, the shared spot when it has been round the app
const spots = { phone: $('.phone'), app: $('.map') };
const light = (k) => { const e = spots[k]; if (!e.classList.contains('off')) return; e.classList.remove('off'); if (k === 'phone') e.classList.add('buzz'); };
if (!calm) for (const k in spots) { // never left dark: on screen for a while, or focused, is enough
  const e = spots[k]; let t; e.classList.add('off'); e.addEventListener('focusin', () => light(k));
  new IntersectionObserver(([x], o) => { clearTimeout(t); if (x.isIntersecting) t = setTimeout(() => { light(k); o.disconnect(); }, root.classList.contains('nogl') ? 250 : 2500); }, { threshold: 0.55 }).observe(e);
}

// ---- phone
const tell = $('.tell'); tell.onclick = () => { if (tell.ariaDisabled === 'true') return; tell.ariaDisabled = 'true'; tell.firstElementChild.textContent = tell.dataset.sent; $('.chat').classList.add('on'); };

// ---- app: pick a feature, see its screen
const feats = $$('.feat button'), shots = $$('.ap-s img:not(.base)');
const slideFeat = slider($('.feat'), feats, () => feats.find((b) => b.ariaPressed === 'true'));
feats.forEach((b, i) => (b.onclick = () => { light('app'); feats.forEach((f, j) => f.setAttribute('aria-pressed', i === j)); shots.forEach((s, j) => s.classList.toggle('on', i === j)); slideFeat(); }));

// ---- help tabs
let slideTabs; const tabs = $$('[role=tab]'), pick = (i, f) => { tabs.forEach((t, j) => { t.setAttribute('aria-selected', i === j); t.tabIndex = i === j ? 0 : -1; $('#' + t.getAttribute('aria-controls')).hidden = i !== j; }); slideTabs?.(); if (f) tabs[i].focus(); };
tabs.forEach((t, i) => { t.onclick = () => pick(i); t.onkeydown = (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); pick(1 - i, true); } }; });
slideTabs = slider($('.seg'), tabs, () => tabs.find((t) => t.ariaSelected === 'true'));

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
    form.hidden = true; done.hidden = false; done.focus({ preventScroll: true });
  } catch { fail(form.dataset.fail); btn.disabled = false; lab.textContent = txt; }
};

// ---- the glass tube, once the page itself is up
const boot = async () => { try { await document.fonts.ready; const { start } = await import('./gl/index.js'); scene = await start($('#gl'), calm, light); if (location.hostname === 'localhost') window.__line = scene; } catch (e) { root.classList.add('nogl'); console.info('3D off:', e.message); } };
requestAnimationFrame(() => setTimeout(boot, 0));
