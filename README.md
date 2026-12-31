# safesips.org

The SafeSips website. When the page opens, the drink rises through the glass letters of the logo. From the last letter, a glass tube runs down the whole page and fills up as you scroll. When the drink reaches the phone, the alert appears; once it has been round the app, the shared location shows up.

It is a static site. GitHub Pages serves the root of `main`, so **a merge to `main` is live within minutes**.

## Work on it

```
npm install
npm run dev     # http://localhost:4500, rebuilds on save
npm run build   # writes index.html, ro/, privacy/, terms/, 404.html and assets/
```

Edit files in `src/`, run the build, and commit the built files too. Never edit the built HTML by hand.

| File | What it holds |
| --- | --- |
| `src/content.mjs` | All text, English and Romanian |
| `src/page.mjs` | HTML templates |
| `src/style.css` | Styles |
| `src/main.js` | Headings, menu, buttons, waiting list form |
| `src/gl/` | The logo and the glass tube; `index.js` lists what each file does. `route.js` holds the tube's route, measured from the real page: check it on desktop and mobile after moving things around. `intro.js` holds the timing of the opening |
| `src/logo.mjs` | The logo: every letter as a few strokes, melted into one shape |
| `src/glasses.mjs` | The drawings behind `assets/glass-*.webp`. The build does not use it: after a change, export `glass(name)` (an SVG) to WebP at 884 × 1280 yourself |
| `assets/app-*.webp` | Screens of the real app, taken from a local copy with made-up people and a public spot in central Bucharest. Retake them when the app changes, and never with real users. The map needs its OpenStreetMap credit |
| `assets/icon-*.png`, `favicon.ico` | The blue and white logo, as in the app |

`CNAME`, `app/index.html` (redirect to app.safesips.org) and `waitlist.apps-script.gs` (the script behind the form) are not built. Leave them in place.

## What the text may claim

The pen is not built yet and nothing has been measured on real drugs. Until that changes:

- Say "possible signal". Never "safe", "spiked" or "accurate" as a result.
- Give no accuracy, speed or detection figures.
- Don't claim GHB. How to detect it is still open.
- Never blame the person who was spiked. In an emergency it is always 112.
- Health advice needs a source, linked on the page.

## Licences

Fonts: [Anybody](https://github.com/Etcetera-Type-Co/Anybody) and [Bricolage Grotesque](https://github.com/ateliertriay/bricolage), both under the SIL Open Font License 1.1, subset for this site. Library: [OGL](https://github.com/oframe/ogl) (Unlicense).
