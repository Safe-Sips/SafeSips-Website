import { LOGO } from './logo.mjs';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const lines = (h) => h.map((l) => `<span class="ln">${l}</span>`).join(' ');
const SITE = 'https://safesips.org';

const logo = `<svg viewBox="0 0 712 710" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="${LOGO}"/></svg>`;
const arrow = `<svg class="ar" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M12.5 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

function head(t, o) {
  const path = o.path || '/';
  const url = SITE + t.dir + path;
  const enUrl = SITE + path, roUrl = SITE + '/ro' + path;
  return `<!doctype html>
<html lang="${t.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(o.title)}</title>
<meta name="description" content="${esc(o.desc)}">
<meta name="theme-color" content="${o.theme || '#B8C5D6'}">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="en" href="${enUrl}">
<link rel="alternate" hreflang="ro" href="${roUrl}">
<link rel="alternate" hreflang="x-default" href="${enUrl}">
<link rel="icon" href="/assets/icon.svg" type="image/svg+xml">
<link rel="icon" href="/assets/icon-32.png" sizes="32x32">
<link rel="apple-touch-icon" href="/assets/icon-180.png">
<link rel="manifest" href="/site.webmanifest">
<meta property="og:type" content="website">
<meta property="og:site_name" content="SafeSips">
<meta property="og:title" content="${esc(o.title)}">
<meta property="og:description" content="${esc(o.desc)}">
<meta property="og:url" content="${url}">
<meta property="og:locale" content="${t.lang === 'ro' ? 'ro_RO' : 'en_GB'}">
<meta property="og:image" content="${SITE}/assets/og-${t.lang}.jpg">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="/assets/fonts/bebas.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/nunito.woff2" as="font" type="font/woff2" crossorigin>
<style>${o.css}</style>
${o.head || ''}
</head>`;
}

const footer = (t) => `
<footer class="foot">
  <a class="foot-logo" href="${t.dir}/" aria-label="SafeSips">${logo}</a>
  <div class="foot-main">
    <p class="foot-line">${t.foot.line}</p>
    <nav aria-label="Footer">
      <a href="https://app.safesips.org/">${t.foot.app}</a>
      <a href="https://www.instagram.com/safesipss/" rel="noopener">Instagram</a>
      <a href="mailto:safesipss@gmail.com">safesipss@gmail.com</a>
      <a href="${t.dir}/privacy/">${t.foot.privacy}</a>
      <a href="${t.dir}/terms/">${t.foot.terms}</a>
    </nav>
    <p><strong>${t.foot.emergency}</strong> ${t.foot.disclaimer}</p>
    <p>© 2026 SafeSips. ${t.foot.made}.</p>
  </div>
</footer>`;

function phone(t) {
  const p = t.phone;
  return `
<div class="phone" id="phone" data-screen="lock">
  <div class="ph-body" role="group" aria-label="${esc(p.alt)}">
    <div class="ph-screen">
      <div class="ph-lock">
        <p class="ph-time" aria-hidden="true">00:49</p>
        <div class="ph-note">
          <p class="ph-app"><i></i>SafeSips<span>${p.now}</span></p>
          <p class="ph-title">${p.title}</p>
          <p>${p.body}</p>
          <button type="button" id="tell"><span class="a">${p.btn}</span><span class="b">${p.sent}</span></button>
        </div>
        <div class="ph-chat" aria-live="polite">
          <p class="msg m1"><b>Ana</b>${p.ana}</p>
          <p class="msg m2"><b>Mia</b>${p.mia}</p>
        </div>
      </div>
      <div class="ph-map">
        <svg viewBox="0 0 300 620" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <rect width="300" height="620" fill="#e9e4f3"/>
          <path d="M-10 90 120 60 150 190 10 230zM190 40 320 20V150L215 170zM-10 290 90 270 110 400-10 430zM170 240 310 215V330L190 350zM140 430 320 390V520L160 540z" fill="#d9d1ea"/>
          <path d="M30 470Q80 440 110 480T90 590L10 600z" fill="#cfe3cf"/>
          <path d="M165-10 175 200 130 300 150 640M-10 255 320 190M-10 450 320 370" fill="none" stroke="#fff" stroke-width="13"/>
          <path d="M60-10 85 250M240 190 262 640M-10 350 140 330" fill="none" stroke="#fff" stroke-width="6"/>
          <path d="M-10 560Q120 520 320 580" fill="none" stroke="#a9c4ea" stroke-width="22"/>
          <circle class="ring" cx="158" cy="282" r="78" fill="#f5b800" fill-opacity=".28" stroke="#e0a400" stroke-width="2.5"/>
          <circle cx="178" cy="262" r="8" fill="#1f5eff" stroke="#fff" stroke-width="3"/>
          <g fill="#001F3F"><circle cx="66" cy="180" r="13"/><circle cx="250" cy="420" r="13"/></g>
          <path d="M66 173v14M59 180h14M250 413v14M243 420h14" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
        </svg>
        <p class="tag t1">${p.map}</p><p class="tag t2">${p.police}</p><p class="tag t3">${p.pharm}</p>
        <p class="ph-sheet">${p.mapNote}</p>
      </div>
    </div>
  </div>
  <p class="ph-cap"><span class="c1">${p.mock}</span><span class="c2">${p.mock2}</span></p>
</div>`;
}

export function page(t, o) {
  const s = t;
  const ld = {
    '@context': 'https://schema.org', '@graph': [
      { '@type': 'Organization', '@id': SITE + '/#org', name: 'SafeSips', url: SITE + '/', logo: SITE + '/assets/icon-512.png', email: 'safesipss@gmail.com', sameAs: ['https://www.instagram.com/safesipss/'], areaServed: 'RO' },
      { '@type': 'WebSite', name: 'SafeSips', url: SITE + t.dir + '/', inLanguage: t.lang, description: t.desc, publisher: { '@id': SITE + '/#org' } },
      { '@type': 'FAQPage', inLanguage: t.lang, mainEntity: t.faq.items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, '') } })) },
    ],
  };
  const steps = (id, list) => `<ol id="${id}" class="steps">${list.map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join('')}</ol>`;

  return head(t, {
    ...o, title: t.title, desc: t.desc,
    head: `<script type="application/ld+json">${JSON.stringify(ld)}</script>
<script>document.documentElement.classList.add('js')</script>
<script type="module" src="${o.js}"></script>`,
  }) + `
<body>
<a class="skip" href="#status">${t.skipFilm}</a>

<header class="top" id="top">
  <a class="logo" href="#hero" aria-label="SafeSips">${logo}</a>
  <nav class="links" id="links" aria-label="${t.menu}">
    ${t.nav.map(([h, l]) => `<a href="${h}">${l}</a>`).join('\n    ')}
    <a class="helplink" href="#tonight">${t.help}</a>
  </nav>
  <div class="tools">
    <a class="lang" href="${t.other.href}" hreflang="${t.other.lang}" lang="${t.other.lang}" title="${t.other.title}" aria-label="${t.other.title}">${t.other.label}</a>
    <a class="btn small" href="#waitlist">${t.cta}</a>
    <button class="burger" id="burger" type="button" aria-expanded="false" aria-controls="links" aria-label="${t.menu}"><i></i><i></i></button>
  </div>
</header>

<main>
<div class="film" id="film">
  <div class="stage" id="stage">
    <canvas id="gl" aria-hidden="true"></canvas>

    <section class="ch hero" id="hero" data-ch="hero">
      <h1 class="big">${lines(s.hero.h)}</h1>
      <div class="foot-row">
        <p class="lead">${s.hero.p}</p>
        <a class="btn" href="#waitlist">${t.cta}${arrow}</a>
      </div>
    </section>

    <section class="ch pen" id="pen" data-ch="pen">
      <div class="copy"><h2 class="big">${lines(s.pen.h)}</h2><p>${s.pen.p}</p><p class="hint">${s.pen.drag}</p></div>
    </section>

    <section class="ch open" id="open" data-ch="open">
      <div class="copy"><h2 class="big">${lines(s.open.h)}</h2><p>${s.open.p}</p></div>
      <ul class="parts" id="parts">${s.open.parts.map((x) => `<li><span>${x}</span></li>`).join('')}</ul>
    </section>

    <section class="ch glasses" id="problem" data-ch="glasses">
      <h2 class="big">${lines(s.glasses.h)}</h2>
      <div class="pick" id="pick">
        <p class="ask">${s.glasses.p}</p>
        <div class="btns"><button type="button" class="btn line" data-g="0">${s.glasses.left}</button><button type="button" class="btn line" data-g="1">${s.glasses.right}</button></div>
        <div class="reveal" aria-live="polite"><p class="ans">${s.glasses.reveal}</p><p>${s.glasses.stat} <a href="${s.glasses.sourceUrl}" rel="noopener">${s.glasses.source}</a></p></div>
      </div>
    </section>

    <section class="ch dip" id="how" data-ch="dip">
      <div class="copy"><h2 class="big">${lines(s.dip.h)}</h2><p>${s.dip.p}</p></div>
    </section>

    <section class="ch channels" id="channels" data-ch="channels">
      <ul class="names" id="names">${s.channels.names.map(([n, c], i) => `<li class="n${i}"><b>${n}</b><span>${c}</span></li>`).join('')}</ul>
      <div class="copy"><h2 class="big">${lines(s.channels.h)}</h2><p>${s.channels.p}</p></div>
    </section>

    <section class="ch signal" id="signal" data-ch="signal">
      <div class="copy"><h2 class="big">${lines(s.signal.h)}</h2><p>${s.signal.p}</p><p class="note">${t.phone.mock}</p></div>
    </section>
    ${phone(t)}
    <section class="ch app" id="app" data-ch="app">
      <div class="copy"><h2 class="big">${lines(s.app.h)}</h2><p>${s.app.p}</p><a class="btn" href="https://app.safesips.org/">${s.app.btn}${arrow}</a><p class="note">${t.phone.mock2}</p></div>
    </section>

    <section class="ch dawn" id="waitlist" data-ch="dawn">
      <div class="copy"><h2 class="big">${lines(s.dawn.h)}</h2><p class="lead">${s.dawn.p}</p></div>
      <form class="pocket" id="wl" action="mailto:safesipss@gmail.com" method="post" enctype="text/plain" novalidate>
        <h3>${s.form.h}</h3>
        <p>${s.form.p}</p>
        <div class="fields">
          <label for="wl-email">${s.form.email}</label>
          <input id="wl-email" name="email" type="email" autocomplete="email" inputmode="email" required aria-describedby="wl-msg">
          <label for="wl-name">${s.form.name}</label>
          <input id="wl-name" name="name" type="text" autocomplete="given-name" maxlength="80">
          <input class="hp" name="botcheck" type="text" tabindex="-1" autocomplete="off" aria-hidden="true">
        </div>
        <button class="btn" type="submit">${s.form.submit}</button>
        <p class="msg-line" id="wl-msg" role="status"></p>
        <p class="fine">${s.form.fine} <a href="${t.dir}/privacy/">${s.form.privacy}</a></p>
      </form>
    </section>

    <div class="hud">
      <p class="clock" id="clock" role="img" aria-label="${t.clock}">21:40</p>
      <p class="go" id="go">${s.hero.scroll}</p>
      <button class="sound" id="sound" type="button" aria-pressed="false" aria-label="${t.soundOn}" data-on="${t.soundOn}" data-off="${t.soundOff}"><i></i><i></i><i></i><i></i></button>
    </div>
  </div>
</div>

<section class="band status" id="status">
  <div class="wrap">
    <div class="hd"><h2 class="big">${lines(s.status.h)}</h2><p>${s.status.p}</p></div>
    <dl class="rows">${s.status.rows.map(([a, b, c], i) => `<div class="r${i}"><dt>${a}</dt><dd class="st">${b}</dd><dd>${c}</dd></div>`).join('')}</dl>
    <div class="limits"><h3>${s.status.limitH}</h3><ul>${s.status.limits.map((x) => `<li>${x}</li>`).join('')}</ul></div>
  </div>
</section>

<section class="band tonight" id="tonight">
  <div class="wrap">
    <div class="hd"><h2 class="big">${lines(s.tonight.h)}</h2><p>${s.tonight.p}</p>
      <a class="call" href="tel:112">${s.tonight.call}<span>${s.tonight.callNote}</span></a></div>
    <div class="who" id="who">
      <div class="tabs" role="tablist">${s.tonight.tabs.map((x, i) => `<button type="button" role="tab" id="tab${i}" aria-controls="p${i}" aria-selected="${!i}"${i ? ' tabindex="-1"' : ''}>${x}</button>`).join('')}</div>
      <div role="tabpanel" id="p0" aria-labelledby="tab0">${steps('s0', s.tonight.me)}</div>
      <div role="tabpanel" id="p1" aria-labelledby="tab1">${steps('s1', s.tonight.friend)}</div>
      <p class="fine">${s.tonight.note} <a href="${s.tonight.sourceUrl}" rel="noopener">${s.tonight.source}</a>. <a href="https://app.safesips.org/">${s.tonight.more}</a>.</p>
    </div>
  </div>
</section>

<section class="band faq" id="faq">
  <div class="wrap">
    <h2 class="big">${lines(s.faq.h)}</h2>
    <div class="qs">${s.faq.items.map(([q, a]) => `<details name="faq"><summary>${q}<i></i></summary><p>${a}</p></details>`).join('')}</div>
  </div>
</section>
</main>
${footer(t)}
<script type="application/json" id="copy">${JSON.stringify({ lang: t.lang, ...t.form }).replace(/</g, '\\u003c')}</script>
</body>
</html>
`;
}

export function legal(t, kind, o) {
  const [title, body] = t.legal[kind];
  const alt = t.other.lang === 'ro' ? `/ro/${kind}/` : `/${kind}/`;
  return head(t, { ...o, path: `/${kind}/`, title: `${title} | SafeSips`, desc: `${title}, safesips.org.`, theme: '#ffffff' }) + `
<body class="plain">
<header class="top"><a class="logo" href="${t.dir}/" aria-label="SafeSips">${logo}</a><div class="tools"><a class="lang" href="${alt}" hreflang="${t.other.lang}" lang="${t.other.lang}" aria-label="${t.other.title}">${t.other.label}</a></div></header>
<main class="doc"><h1 class="big">${title}</h1><p class="fine">${t.legal.updated}</p>${body}<p><a class="btn" href="${t.dir}/">${t.legal.back}</a></p></main>
${footer(t)}
</body></html>
`;
}

export function notFound(t, o) {
  return head(t, { ...o, title: 'This glass is empty | SafeSips', desc: 'Page not found.' }).replace('<meta name="theme-color"', '<meta name="robots" content="noindex">\n<meta name="theme-color"') + `
<body class="plain lost">
<header class="top"><a class="logo" href="/" aria-label="SafeSips">${logo}</a></header>
<main class="doc">
<svg viewBox="0 0 200 240" aria-hidden="true"><path d="M30 20h140l-16 196a10 10 0 0 1-10 9H56a10 10 0 0 1-10-9z" fill="#fff" fill-opacity=".35" stroke="#001F3F" stroke-width="7" stroke-linejoin="round"/><path d="M45 196h110" stroke="#001F3F" stroke-width="7"/><path d="M62 48l9 118" stroke="#fff" stroke-width="9" stroke-linecap="round"/></svg>
<h1 class="big">This glass is empty</h1><p>There’s no page here. <span lang="ro">Aici nu e nicio pagină.</span></p><p><a class="btn" href="/">Back to SafeSips</a></p></main>
</body></html>
`;
}
