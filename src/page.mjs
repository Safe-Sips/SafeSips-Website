import { WORDS, outline } from './logo.mjs';
import { INNER } from './gl/glass.js';

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const fit = (lines, tag = 'h2', attr = '') => `<${tag} class="fit" ${attr}>${lines.map((l) => `<span class="ln"><span>${l}</span></span>`).join(' ')}</${tag}>`;
const wave = `<svg class="wave" viewBox="0 0 1200 80" preserveAspectRatio="none" aria-hidden="true"><path d="M0 80V46C200 20 400 20 600 46S1000 72 1200 46V80Z"/></svg>`;
const arrow = `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

// the glass, the drink in it and (so that the glass shows on any colour) its thin edge: the same shapes the 3D scene draws over them
const INK = WORDS.map((w) => w.letters.map((l) => [outline(l), outline(l, INNER)]));
const logo = (label) => `<div class="logo" role="img" aria-label="${label}">${WORDS.map((w, i) => `<svg class="word" data-word="${i}" viewBox="${w.box.join(' ')}" aria-hidden="true"><path class="tube" d="${INK[i].map((l) => l[0]).join('')}"/><path class="juice" d="${INK[i].map((l) => l[1]).join('')}"/></svg>`).join('')}</div>`;

const drink = (d) => `<img src="/assets/glass-${d}.webp" width="442" height="640" alt="" loading="lazy" decoding="async">`;

function head(t, { title, desc, path, alt, robots = '' }) {
  const url = 'https://safesips.org' + path;
  return `<!doctype html>
<html lang="${t.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title}</title>
<meta name="description" content="${esc(desc)}">
${robots || `<link rel="canonical" href="${url}">
${alt.map(([l, h]) => `<link rel="alternate" hreflang="${l}" href="https://safesips.org${h}">`).join('\n')}`}
<meta name="theme-color" content="#c9b8ff">
<meta property="og:type" content="website"><meta property="og:site_name" content="SafeSips">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}"><meta property="og:locale" content="${t.locale}">
<meta property="og:image" content="https://safesips.org/assets/og-${t.lang}.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.ico?v=2" sizes="16x16 32x32 48x48"><link rel="icon" href="/assets/icon-192.png?v=2" sizes="192x192" type="image/png"><link rel="apple-touch-icon" href="/assets/icon-180.png?v=2"><link rel="manifest" href="/site.webmanifest">
<link rel="preload" href="/assets/anybody.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/assets/bricolage.woff2" as="font" type="font/woff2" crossorigin>`;
}

const foot = (t) => `<footer class="foot">
  <div class="foot-in">
    <p class="foot-line">${t.foot.line}</p>
    <ul>
      <li><a href="https://app.safesips.org/">${t.foot.app}</a></li>
      <li><a href="${t.legalDir}/privacy/">${t.foot.privacy}</a></li>
      <li><a href="${t.legalDir}/terms/">${t.foot.terms}</a></li>
      <li><a href="mailto:safesipss@gmail.com">safesipss@gmail.com</a></li>
      <li><a href="${t.other.href}" lang="${t.other.lang}" hreflang="${t.other.lang}">${t.other.name}</a></li>
    </ul>
    <p class="fine">${t.foot.dis}</p>
    <p class="fine">${t.foot.by} · 2026</p>
  </div>
</footer>`;

export function page(t, css, js) {
  // --vh is 1% of the screen height. Phones keep it until they are turned: some browsers change vh and svh whenever the address bar slides away, which moves the page under you.
  // It is measured for a moment longer after a turn, because the first height reported can be wrong.
  const ld = { '@context': 'https://schema.org', '@type': 'Organization', name: 'SafeSips', url: 'https://safesips.org', logo: 'https://safesips.org/assets/icon-512.png', email: 'safesipss@gmail.com', description: t.desc, address: { '@type': 'PostalAddress', addressLocality: 'Bucharest', addressCountry: 'RO' } };
  const steps = (id, list, hidden) => `<div id="${id}" role="tabpanel" aria-labelledby="t-${id}" ${hidden ? 'hidden' : ''}><ol class="steps">${list.map(([a, b]) => `<li><h3>${a}</h3><p>${b}</p></li>`).join('')}</ol></div>`;
  return `${head(t, { title: t.title, desc: t.desc, path: t.href, alt: [['en', '/'], ['ro', '/ro/'], ['x-default', '/']] })}
<style>${css}</style>
<script>{const d=document.documentElement,c=d.classList;c.add('js');{let w=0,t=0;const m=()=>innerHeight&&d.style.setProperty('--vh',innerHeight/100+'px'),v=()=>{const n=d.clientWidth;if(n!==w){w=n;t=performance.now()+700;setTimeout(m,350);setTimeout(m,700)}else if(performance.now()>t&&matchMedia('(pointer:coarse)').matches)return;m()};v();addEventListener('resize',v)}try{const s=sessionStorage;s.place&&c.add('mv');(s.low||matchMedia('(prefers-reduced-motion:reduce)').matches||document.referrer.startsWith(location.origin+'/'))&&c.add('full');addEventListener('pagehide',()=>{scrollY>innerHeight*.3?s.low=1:s.removeItem('low')})}catch{}setTimeout(()=>{c.add('ft');c.remove('mv')},1500)}</script>
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<script type="module" src="${js}"></script>
</head>
<body>
<a class="skip" href="#main">${t.skip}</a>
<canvas id="gl" aria-hidden="true"></canvas>
<header class="top">
  <nav id="nav" aria-label="${t.menu}"><ul>${t.nav.map(([h, l]) => `<li><a href="${h}">${l}</a></li>`).join('')}<li class="only-m"><a href="${t.other.href}" lang="${t.other.lang}" hreflang="${t.other.lang}">${t.other.name}</a></li></ul></nav>
  <div class="top-r">
    <a class="help" href="#tonight">${t.help}</a>
    <a class="lang" href="${t.other.href}" lang="${t.other.lang}" hreflang="${t.other.lang}" aria-label="${t.other.short}, ${t.other.name}">${t.other.short}</a>
    <button class="ico burger" type="button" aria-expanded="false" aria-controls="nav" aria-label="${t.menu}" data-open="${t.menu}" data-close="${t.close}"><i></i><i></i></button>
  </div>
</header>

<main id="main">
<section class="sec lilac hero" id="top">
  ${logo('SafeSips')}
  <div class="hero-b">
    <div class="hero-t">
      ${fit(t.hero.h, 'h1')}
      <p class="lead">${t.hero.p}</p>
      <div class="row"><a class="btn" href="#join">${t.join}</a><a class="txt" href="#guess">${t.hero.more}${arrow}</a></div>
    </div>
  </div>
</section>

<section class="sec cream guess" id="guess">${wave}
  <div class="guess-t" aria-live="polite">
    <div class="q">${fit(t.guess.h)}<p class="lead"><strong>${t.guess.q}</strong></p></div>
    <div class="a" hidden>${fit(t.guess.a[0], 'h2', 'tabindex="-1"')}<p class="lead"><span class="why" data-p="${esc(t.guess.p)}" data-p2="${esc(t.guess.p2)}" data-pw="${esc(t.guess.pw)}" data-win="${esc(t.guess.win.join('|'))}">${t.guess.p}</span> <a class="src" href="${t.guess.url}">${t.guess.src}</a></p><button type="button" class="btn again">${t.guess.again}</button></div>
  </div>
  <div class="shelf">${t.guess.opts.map((o, i) => `<button type="button" class="glass" data-a="${esc(t.guess.a[i].join('|'))}">${drink('juice')}<span data-o="${o}" data-was="${t.guess.was}" data-pick="${t.guess.pick}">${o}</span></button>`).join('')}</div>
</section>

<section class="sec lilac pen" id="pen">${wave}
  <img class="shot" src="/assets/pen-photo.webp" srcset="/assets/pen-photo-s.webp 358w, /assets/pen-photo.webp 654w" sizes="(max-width:920px) 230px, 310px" width="654" height="1500" alt="${esc(t.pen.alt)}" loading="lazy" decoding="async">
  <div class="pn-t">${fit(t.pen.h)}<p class="lead">${t.pen.p}</p>
    <ul class="pts">${t.pen.points.map(([a, b]) => `<li><h3>${a}</h3><p>${b}</p></li>`).join('')}</ul></div>
</section>

<section class="sec pink phone-s" id="phone">${wave}
  <div class="ph-t">${fit(t.phone.h)}<p class="lead">${t.phone.p}</p></div>
  <div class="phone"><div class="scr">
    <div class="isl"></div>
    <p class="clk" aria-hidden="true">23:47</p>
    <div class="alert"><div class="al-h"><b>SafeSips</b><span>${t.phone.now}</span></div><h3>${t.phone.t}</h3><p>${t.phone.b}</p><button type="button" class="tell" data-sent="${t.phone.sent}"><span>${t.phone.btn}</span></button></div>
    <ul class="chat" aria-live="polite">${t.phone.chat.map(([n, m]) => `<li><b>${n}</b>${m}</li>`).join('')}</ul>
  </div></div>
</section>

<section class="sec ink app" id="app">${wave}
  <div class="ap-t">${fit(t.app.h)}<p class="lead">${t.app.p}</p></div>
  <div class="map"><div class="ap">
    <i class="isl"></i><div class="ap-s">
      <img class="base" src="/assets/app-map-off.webp" width="660" height="1354" alt="" loading="lazy" decoding="async">
      ${['map', 'checkin', 'help'].map((n, i) => `<img${i ? '' : ' class="on"'} src="/assets/app-${n}.webp" width="660" height="1354" alt="${t.app.alt[i]}" loading="lazy" decoding="async">`).join('\n      ')}
    </div>
  </div></div>
  <div class="ap-l"><ul class="feat">${t.app.list.map(([a, b], i) => `<li><button type="button" aria-pressed="${!i}"><b>${a}</b><span>${b}</span></button></li>`).join('')}</ul>
    <a class="btn" href="https://app.safesips.org/">${t.app.btn}${arrow}</a>
    <p class="fine">${t.app.note} <a href="https://www.openstreetmap.org/copyright">©&nbsp;OpenStreetMap contributors</a></p></div>
</section>

<section class="sec cream tonight" id="tonight">${wave}
  <div class="tn-l">${fit(t.tonight.h)}<p class="lead">${t.tonight.p}</p>
    <a class="call" href="tel:112"><b>${t.tonight.call}</b><span>${t.tonight.callT}</span></a></div>
  <div class="tn-r">
    <div class="seg" role="tablist" aria-label="${t.tonight.whoL}"><button role="tab" type="button" id="t-me" aria-controls="me" aria-selected="true">${t.tonight.who[0]}</button><button role="tab" type="button" id="t-friend" aria-controls="friend" aria-selected="false" tabindex="-1">${t.tonight.who[1]}</button></div>
    ${steps('me', t.tonight.me)}${steps('friend', t.tonight.friend, true)}
    <p class="fault">${t.tonight.fault}</p>
    <p class="fine">${t.tonight.src} <a href="${t.tonight.hse}">HSE Ireland</a> ${t.tonight.and} <a href="${t.tonight.uk}">UK Home Office</a>. ${t.tonight.note}</p>
  </div>
</section>

<section class="sec pink faq-s" id="faq">${wave}
  <div class="st">${fit(t.status.h)}<p class="lead">${t.status.p}</p>
    <dl class="stat">${t.status.rows.map(([a, b], i) => `<div><dt>${a}</dt><dd class="s${i}">${b}</dd></div>`).join('')}</dl></div>
  <div class="faq"><h2 class="fq-h">${t.faq.h}</h2>${t.faq.items.map(([q, a]) => `<details name="faq"><summary>${q}<i aria-hidden="true"></i></summary><p>${a}</p></details>`).join('')}</div>
</section>

<section class="sec lilac join" id="join">${wave}
  <div class="jn-l">${fit(t.joinS.h)}<p class="lead">${t.joinS.p}</p>
    <noscript><p class="lead">${t.lang === 'ro' ? 'Scrie-ne la' : 'Write to us at'} <a href="mailto:safesipss@gmail.com">safesipss@gmail.com</a></p></noscript>
    <form novalidate data-lang="${t.lang}" data-bad="${esc(t.joinS.bad)}" data-fail="${esc(t.joinS.fail)}" data-dup="${esc(t.joinS.dup)}" data-busy="${t.joinS.busy}">
      <div class="f"><label for="em">${t.joinS.email}</label><input id="em" name="email" type="email" autocomplete="email" inputmode="email" required aria-describedby="er"></div>
      <div class="f"><label for="nm">${t.joinS.name}</label><input id="nm" name="name" type="text" autocomplete="given-name" maxlength="80"></div>
      <div class="hp" aria-hidden="true"><label>Company<input name="company" tabindex="-1" autocomplete="off"></label></div>
      <p class="err" id="er" role="alert"></p>
      <button class="btn" type="submit"><span>${t.joinS.btn}</span></button>
      <p class="fine">${t.joinS.fine} <a href="${t.legalDir}/privacy/">${t.joinS.priv}</a></p>
    </form>
    <div class="done" tabindex="-1" hidden><p class="lead"><strong>${t.joinS.ok}</strong></p><p>${t.joinS.okT}</p></div>
  </div>
  <div class="last" aria-hidden="true">${['cola', 'beer', 'juice', 'water', 'wine'].map((d) => drink(d)).join('')}</div>
</section>
</main>
${foot(t)}
</body></html>`;
}

const plain = (t, css, h, body, back) => `${h}
<style>${css}</style></head><body class="plain">
<header class="top"><div class="top-r"><a class="home" href="${t.href}">${back}</a></div></header>
<main id="main" class="doc">${body}</main>${foot(t)}</body></html>`;

export function legal(t, css, kind) {
  const [title, html] = t.legal[kind];
  const h = head(t, { title: `${title} | SafeSips`, desc: `${title}: safesips.org`, path: `${t.legalDir}/${kind}/`, alt: [['en', `/${kind}/`], ['ro', `/ro/${kind}/`]] });
  return plain(t, css, h, `<h1>${title}</h1><p class="fine">${t.legal.upd}</p>${html}<p><a class="btn" href="${t.href}">${t.legal.back}</a></p>`, t.legal.back);
}
export function notFound(t, css) {
  return plain(t, css, head(t, { title: `${t.nf.t} | SafeSips`, desc: t.desc, path: '/404.html', alt: [], robots: '<meta name="robots" content="noindex">' }), `<h1>${t.nf.h.join(' ')}</h1><p>${t.nf.p}</p><p><a class="btn" href="/">${t.nf.b}</a></p>`, t.nf.b);
}
