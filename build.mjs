// Builds the static site into the repo root (GitHub Pages serves main:/).
//   npm run build   one build
//   npm run dev     build + local server on http://localhost:4321
import { build } from 'esbuild';
import { mkdirSync, writeFileSync, readFileSync, rmSync, cpSync, existsSync, statSync, readdirSync } from 'node:fs';
import { createServer } from 'node:http';
import { gzipSync } from 'node:zlib';
import { join, extname } from 'node:path';

async function run() {
  const v = '?v=' + Date.now(); // re-read sources on every dev build
  const { page, legal, notFound } = await import('./src/page.mjs' + v);
  const { en, ro } = await import('./src/content.mjs' + v);

  rmSync('assets/js', { recursive: true, force: true });
  mkdirSync('assets/fonts', { recursive: true });
  cpSync('src/fonts', 'assets/fonts', { recursive: true });

  const js = await build({
    entryPoints: ['src/main.js'], bundle: true, splitting: true, format: 'esm', minify: true,
    target: 'es2020', outdir: 'assets/js', entryNames: '[name]-[hash]', chunkNames: '[name]-[hash]',
    metafile: true, legalComments: 'none',
  });
  const entry = Object.entries(js.metafile.outputs).find(([, o]) => o.entryPoint === 'src/main.js')[0];
  const css = (await build({ entryPoints: ['src/style.css'], bundle: true, minify: true, write: false, external: ['/assets/*'] })).outputFiles[0].text.trim();

  const o = { css, js: '/' + entry };
  const out = (p, s) => { mkdirSync(join('.', p, '..'), { recursive: true }); writeFileSync(p, s); };
  out('index.html', page(en, o));
  out('ro/index.html', page(ro, o));
  for (const [t, d] of [[en, ''], [ro, 'ro/']]) for (const k of ['privacy', 'terms']) out(`${d}${k}/index.html`, legal(t, k, o));
  out('404.html', notFound(en, o));

  const urls = ['/', '/privacy/', '/terms/'];
  const S = 'https://safesips.org';
  out('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.flatMap((u) => ['', '/ro'].map((l) => `<url><loc>${S}${l}${u}</loc><xhtml:link rel="alternate" hreflang="en" href="${S}${u}"/><xhtml:link rel="alternate" hreflang="ro" href="${S}/ro${u}"/></url>`)).join('\n')}\n</urlset>\n`);
  out('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${S}/sitemap.xml\n`);
  out('site.webmanifest', JSON.stringify({ name: 'SafeSips', short_name: 'SafeSips', start_url: '/', display: 'browser', background_color: '#B8C5D6', theme_color: '#B8C5D6', icons: [192, 512].map((n) => ({ src: `/assets/icon-${n}.png`, sizes: `${n}x${n}`, type: 'image/png' })) }, null, 1) + '\n');

  const kb = (f) => (gzipSync(readFileSync(f)).length / 1024).toFixed(1) + ' KB gz';
  console.log('index.html', kb('index.html'));
  for (const f of readdirSync('assets/js')) console.log(f, kb('assets/js/' + f));
}

await run();

if (process.argv.includes('--serve')) {
  const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.xml': 'application/xml', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain' };
  createServer((req, res) => {
    let p = '.' + decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p.includes('..') || p.includes('node_modules') || p.includes('/.git')) { res.writeHead(403).end(); return; }
    if (existsSync(p) && statSync(p).isDirectory()) p = join(p, 'index.html');
    const ok = existsSync(p);
    if (!ok) p = '404.html';
    res.writeHead(ok ? 200 : 404, { 'content-type': types[extname(p)] || 'application/octet-stream', 'cache-control': 'no-store' });
    res.end(readFileSync(p));
  }).listen(process.env.PORT || 4321, () => console.log('http://localhost:' + (process.env.PORT || 4321)));
}
