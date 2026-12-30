import { WORDS, RADIUS, strokePath } from './logo.mjs';
import { ORDER, DRINKS } from './drinks.mjs';

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const fit = (lines, tag = 'h2', attr = '') => `<${tag} class="fit" ${attr}>${lines.map((l) => `<span class="ln"><span>${l}</span></span>`).join(' ')}</${tag}>`;
const wave = `<svg class="wave" viewBox="0 0 1200 80" preserveAspectRatio="none" aria-hidden="true"><path d="M0 80V46C200 20 400 20 600 46S1000 72 1200 46V80Z"/></svg>`;
const arrow = `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const logo = (label) => `<div class="logo" role="img" aria-label="${label}">${WORDS.map((w, i) => `<svg class="word" data-word="${i}" viewBox="${w.box.join(' ')}" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">
<g class="tube" stroke-width="${RADIUS * 2}">${w.strokes.map((s) => `<path d="${strokePath(s)}"/>`).join('')}</g><g class="juice" stroke-width="${RADIUS * 1.5}">${w.strokes.map((s) => `<path pathLength="1" d="${strokePath(s)}"/>`).join('')}</g></svg>`).join('')}</div>`;

const mark = `<svg class="mark" viewBox="200 190 720 720" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="50" stroke-linecap="round" stroke-linejoin="round">${WORDS.map((w) => w.strokes.map((s) => `<path d="${strokePath(s)}"/>`).join('')).join('')}</svg>`;

const picker = (t, id) => `<fieldset class="picker"><legend>${t.pick}</legend><div class="chips">${ORDER.map((d) => `<label style="--c:${DRINKS[d].c[1]}"><input type="radio" name="${id}" value="${d}" data-drink ${d === 'juice' ? 'checked' : ''}><span><i></i>${t.drinks[d]}</span></label>`).join('')}</div></fieldset>`;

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
<link rel="icon" href="/assets/icon.svg" type="image/svg+xml"><link rel="icon" href="/assets/icon-32.png" sizes="32x32"><link rel="apple-touch-icon" href="/assets/icon-180.png"><link rel="manifest" href="/site.webmanifest">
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
  const ld = { '@context': 'https://schema.org', '@type': 'Organization', name: 'SafeSips', url: 'https://safesips.org', logo: 'https://safesips.org/assets/icon-512.png', email: 'safesipss@gmail.com', description: t.desc, address: { '@type': 'PostalAddress', addressLocality: 'Bucharest', addressCountry: 'RO' } };
  const steps = (id, list, hidden) => `<div id="${id}" role="tabpanel" aria-labelledby="t-${id}" ${hidden ? 'hidden' : ''}><ol class="steps">${list.map(([a, b]) => `<li><h3>${a}</h3><p>${b}</p></li>`).join('')}</ol></div>`;
  return `${head(t, { title: t.title, desc: t.desc, path: t.href, alt: [['en', '/'], ['ro', '/ro/'], ['x-default', '/']] })}
<style>${css}</style>
<script>document.documentElement.classList.add('js')</script>
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<script type="module" src="${js}"></script>
</head>
<body>
<a class="skip" href="#main">${t.skip}</a>
<canvas id="gl" aria-hidden="true"></canvas>
<header class="top">
  <a class="brand" href="#top" aria-label="${t.home}">${mark}</a>
  <nav id="nav" aria-label="${t.menu}"><ul>${t.nav.map(([h, l]) => `<li><a href="${h}">${l}</a></li>`).join('')}<li class="only-m"><a href="${t.other.href}" lang="${t.other.lang}" hreflang="${t.other.lang}">${t.other.name}</a></li></ul></nav>
  <div class="top-r">
    <a class="help" href="#tonight">${t.help}</a>
    <a class="lang" href="${t.other.href}" lang="${t.other.lang}" hreflang="${t.other.lang}" aria-label="${t.other.short}, ${t.other.name}">${t.other.short}</a>
    <button class="ico snd" type="button" aria-pressed="false" aria-label="${t.soundOn}" data-on="${t.soundOn}" data-off="${t.soundOff}" hidden><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path class="w" d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path class="x" d="M17 9.5l5 5m0-5l-5 5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button>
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
    ${picker(t.hero, 'd1')}
  </div>
</section>

<section class="sec cream guess" id="guess">${wave}
  <div class="guess-t" aria-live="polite">
    <div class="q">${fit(t.guess.h)}<p class="lead"><strong>${t.guess.q}</strong></p></div>
    <div class="a" hidden>${fit(t.guess.a, 'h2', 'tabindex="-1"')}<p class="lead">${t.guess.p} <a class="src" href="${t.guess.url}">${t.guess.src}</a></p></div>
  </div>
  <div class="shelf">${t.guess.opts.map((o, i) => `<button type="button" class="glass" data-glass="${i}"><svg class="g2d" viewBox="0 0 100 130" aria-hidden="true"><path d="M8 4h84l-9 122H17z" fill="#fff" fill-opacity=".5" stroke="#160a33" stroke-width="3"/><path d="M13 44h74l-6 70H19z" fill="#ff7a1a"/></svg><span>${o}</span></button>`).join('')}</div>
</section>

<section class="sec ink pen pinned" id="pen">${wave}
  <div class="pin under"><div class="big b1">${fit(t.pen.h1)}</div><div class="big b2">${fit(t.pen.h2)}</div></div>
  <div class="pin over"><p class="lead c1">${t.pen.p1}</p><p class="lead c2">${t.pen.p2}</p></div>
</section>

<section class="sec pink inside pinned" id="inside">${wave}
  <div class="pin over">
    ${fit(t.inside.h)}
    <ol class="cap">${t.inside.steps.map(([a, b]) => `<li><h3>${a}</h3><p>${b}</p></li>`).join('')}</ol>
    <p class="fine">${t.inside.note}</p>
  </div>
</section>

<section class="sec cream reading" id="reading">${wave}
  <div class="rd-t">${fit(t.reading.h)}<p class="lead">${t.reading.p}</p></div>
  <div class="graph" role="img" aria-label="${t.reading.alt}"><svg class="g2d" viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden="true"><path d="M0 240C420 240 460 240 540 120S600 30 640 120 760 240 1000 240" fill="none" stroke="#ff7a1a" stroke-width="16"/></svg><span class="fine">${t.reading.ill}</span></div>
  <div class="rd-b">
    <div class="card">
      <div class="seg" role="group" aria-label="${t.reading.label}"><button type="button" data-read="0" aria-pressed="false">${t.reading.flat}</button><button type="button" data-read="1" aria-pressed="true">${t.reading.bump}</button></div>
      <p class="rt" aria-live="polite" data-flat="${esc(t.reading.flatT)}" data-bump="${esc(t.reading.bumpT)}">${t.reading.bumpT}</p>
    </div>
    <div class="card"><h3>${t.reading.hard}</h3><p>${t.reading.hardT}</p>${picker(t.hero, 'd2')}</div>
  </div>
</section>

<section class="sec lilac phone-s" id="phone">${wave}
  <div class="ph-t">${fit(t.phone.h)}<p class="lead">${t.phone.p}</p><p class="fine">${t.phone.note}</p></div>
  <div class="phone"><div class="scr">
    <div class="isl"></div>
    <p class="clk" aria-hidden="true">23:47</p>
    <div class="alert"><div class="al-h"><b>SafeSips</b><span>${t.phone.now}</span></div><h3>${t.phone.t}</h3><p>${t.phone.b}</p><button type="button" class="tell" data-sent="${t.phone.sent}"><span>${t.phone.btn}</span></button></div>
    <ul class="chat" aria-live="polite">${t.phone.chat.map(([n, m]) => `<li><b>${n}</b>${m}</li>`).join('')}</ul>
  </div></div>
</section>

<section class="sec ink app" id="app">${wave}
  <div class="map" role="img" aria-label="${t.app.map}">
    <svg viewBox="0 0 400 400" aria-hidden="true"><defs><clipPath id="mc"><circle cx="200" cy="200" r="196"/></clipPath></defs><g clip-path="url(#mc)"><rect width="400" height="400" fill="#241250"/>
    <path d="M-20 300Q90 260 150 290T300 330 430 300V420H-20Z" fill="#3a1f7a"/><path d="M250-10Q300 60 290 120T340 210L420 230V-10Z" fill="#4b2a96" opacity=".6"/>
    <g fill="none" stroke="#7d5bd6" stroke-width="9" stroke-linecap="round"><path d="M-10 120L410 60M-10 230L410 170M60-10L120 410M190-10L240 410M330-10L350 410"/></g>
    <g fill="none" stroke="#7d5bd6" stroke-width="4" opacity=".7"><path d="M-10 60L200 34M-10 175L330 125M130 110L330 85M90 300L240 270M240 350L410 320M10-10L50 200M260-10L290 160M150 230L175 410"/></g>
    <g fill="#ffd9ea"><rect x="92" y="134" width="26" height="22" rx="4"/><rect x="150" y="60" width="22" height="26" rx="4"/><rect x="262" y="290" width="26" height="22" rx="4"/><rect x="300" y="130" width="22" height="22" rx="4"/></g></g></svg>
    <span class="you">${t.app.you}</span>
  </div>
  <div class="ap-t">${fit(t.app.h)}<p class="lead">${t.app.p}</p><dl>${t.app.list.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><a class="btn" href="https://app.safesips.org/">${t.app.btn}${arrow}</a></div>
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

<section class="sec pink tab" id="tab">${wave}
  <div class="tb-h">${fit(t.tab.h)}<p class="lead">${t.tab.p}</p></div>
  <div class="receipt"><div class="rc">
    <p class="rc-h"><b>${t.tab.head}</b><span>${t.tab.table}</span></p>
    <table><thead class="vh"><tr><th>${t.tab.item}</th><th>${t.tab.state}</th></tr></thead><tbody>${t.tab.rows.map(([a, b]) => `<tr><th scope="row">${a}</th><td>${b}</td></tr>`).join('')}</tbody><tfoot><tr><th scope="row">${t.tab.total}</th><td>${t.tab.totalT}</td></tr></tfoot></table>
    <p class="rc-f">${t.tab.thanks}</p></div></div>
  <div class="faq"><h3 class="fq-h">${t.tab.faqH}</h3>${t.tab.faq.map(([q, a]) => `<details name="faq"><summary>${q}<i aria-hidden="true"></i></summary><p>${a}</p></details>`).join('')}</div>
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
  <div class="last" aria-hidden="true"></div>
</section>
</main>
${foot(t)}
</body></html>`;
}

const plain = (t, css, h, body) => `${h}
<style>${css}</style></head><body class="plain">
<header class="top"><a class="brand" href="${t.href}" aria-label="SafeSips">${mark}</a></header>
<main id="main" class="doc">${body}</main>${foot(t)}</body></html>`;

export function legal(t, css, kind) {
  const [title, html] = t.legal[kind];
  const h = head(t, { title: `${title} | SafeSips`, desc: `${title}: safesips.org`, path: `${t.legalDir}/${kind}/`, alt: [['en', `/${kind}/`], ['ro', `/ro/${kind}/`]] });
  return plain(t, css, h, `<h1>${title}</h1><p class="fine">${t.legal.upd}</p>${html}<p><a class="btn" href="${t.href}">${t.legal.back}</a></p>`);
}
export function notFound(t, css) {
  return plain(t, css, head(t, { title: `${t.nf.t} | SafeSips`, desc: t.desc, path: '/404.html', alt: [], robots: '<meta name="robots" content="noindex">' }), `<h1>${t.nf.h.join(' ')}</h1><p>${t.nf.p}</p><p><a class="btn" href="/">${t.nf.b}</a></p>`);
}
