// Builds the static site into the repo root (GitHub Pages serves it from there).
//   node build.mjs           build once
//   node build.mjs --serve   build, then serve http://localhost:4500 and rebuild on change
import { build } from 'esbuild';
import { mkdir, writeFile, copyFile, readFile, rm, readdir, stat } from 'node:fs/promises';
import { watch } from 'node:fs';
import { createServer } from 'node:http';
import { gzipSync } from 'node:zlib';
import { join, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const out = async (p, s) => { await mkdir(join(root, p, '..'), { recursive: true }); await writeFile(join(root, p), s); };

export async function run() {
  const v = '?t=' + Date.now();
  const { page, legal, notFound } = await import('./src/page.mjs' + v);
  const { en, ro } = await import('./src/content.mjs' + v);
  await rm(join(root, 'assets/js'), { recursive: true, force: true });
  const js = await build({ entryPoints: [join(root, 'src/main.js')], bundle: true, splitting: true, format: 'esm', minify: true, target: 'es2020', outdir: join(root, 'assets/js'), entryNames: '[name]-[hash]', chunkNames: '[name]-[hash]', metafile: true, write: true });
  const css = (await build({ entryPoints: [join(root, 'src/style.css')], minify: true, bundle: true, external: ['/assets/*'], write: false })).outputFiles[0].text;
  const files = Object.entries(js.metafile.outputs);
  const main = '/assets/js/' + files.find(([, o]) => o.entryPoint?.endsWith('main.js'))[0].split('/').pop();
  for (const f of await readdir(join(root, 'src/fonts'))) if (f.endsWith('.woff2')) await copyFile(join(root, 'src/fonts', f), join(root, 'assets', f));
  await out('index.html', page(en, css, main));
  await out('ro/index.html', page(ro, css, main));
  for (const k of ['privacy', 'terms']) { await out(`${k}/index.html`, legal(en, css, k)); await out(`ro/${k}/index.html`, legal(ro, css, k)); }
  await out('404.html', notFound(en, css));
  await out('assets/icon.svg', (await import('./src/icon.mjs')).icon());
  const urls = ['/', '/ro/', '/privacy/', '/terms/', '/ro/privacy/', '/ro/terms/'];
  await out('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `<url><loc>https://safesips.org${u}</loc></url>`).join('\n')}\n</urlset>\n`);
  await out('robots.txt', 'User-agent: *\nAllow: /\nSitemap: https://safesips.org/sitemap.xml\n');
  await out('site.webmanifest', JSON.stringify({ name: 'SafeSips', short_name: 'SafeSips', start_url: '/', display: 'browser', background_color: '#c9b8ff', theme_color: '#c9b8ff', icons: [192, 512].map((s) => ({ src: `/assets/icon-${s}.png`, sizes: `${s}x${s}`, type: 'image/png' })) }));
  const kb = (b) => (gzipSync(b).length / 1024).toFixed(1) + ' KB gz';
  console.log('index.html', kb(await readFile(join(root, 'index.html'))));
  for (const [f] of files) console.log(f.split('/').pop(), kb(await readFile(join(root, f))));
}

await run();

if (process.argv.includes('--serve')) {
  const type = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain', '.webmanifest': 'application/manifest+json' };
  createServer(async (q, r) => {
    let p = normalize(decodeURIComponent(q.url.split('?')[0])).replace(/^([/\\]*\.\.)+/, '');
    let f = join(root, p);
    try { if ((await stat(f)).isDirectory()) f = join(f, 'index.html'); r.writeHead(200, { 'content-type': type[extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); r.end(await readFile(f)); }
    catch { r.writeHead(404, { 'content-type': type['.html'] }); r.end(await readFile(join(root, '404.html'))); }
  }).listen(4500, () => console.log('http://localhost:4500'));
  let t; watch(join(root, 'src'), { recursive: true }, () => { clearTimeout(t); t = setTimeout(() => run().catch((e) => console.error(e.message)), 150); });
}
