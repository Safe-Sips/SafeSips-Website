# safesips.org

One night, told by a pen. Scrolling moves the clock from 21:40 to 06:12.

The site is static and served by GitHub Pages from the repo root, so **the built files are committed**.

```
npm install
node build.mjs           # writes index.html, ro/, privacy/, terms/, 404.html, assets/js, …
node build.mjs --serve   # same, plus a local server on http://localhost:4321
```

Edit `src/`, never the generated HTML.

| File | What it holds |
| --- | --- |
| `src/content.mjs` | every word on the site, English and Romanian |
| `src/page.mjs`, `src/style.css` | markup and styles |
| `src/timeline.js` | chapters: length, clock time, colours |
| `src/main.js` | scroll, clock, header, form |
| `src/gl.js`, `src/pen.js`, `src/shaders.js` | the 3D scene (three.js), loaded after the page |
| `src/audio.js` | club sound, generated in the browser, off by default |

`waitlist.apps-script.gs` is the waitlist backend (deployed by hand in Google Apps Script). `app/` redirects to app.safesips.org.

## Before you change a claim

The pen isn't built and its accuracy isn't measured. Keep it that way in the copy: "possible signal", never "safe drink", and no speed or accuracy numbers until there are published results.
