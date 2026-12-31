# safesips.org

The SafeSips website. A pen writes the logo once when the page opens, then everything stays still.

It is a static site. GitHub Pages serves the root of `main`, so **a merge to `main` is live within minutes**.

## Work on it

```
npm install
npm run dev      # http://localhost:4500, rebuilds on save
npm run build    # writes index.html, ro/, privacy/, terms/, 404.html and assets/
```

Edit files in `src/`, run the build, and commit the built files too. Never edit the built HTML by hand.

| File | What it holds |
| --- | --- |
| `src/content.mjs` | All text, English and Romanian |
| `src/page.mjs` | HTML templates |
| `src/style.css` | Styles |
| `src/main.js` | Headings, menu, buttons, waiting list form |
| `src/gl/` | The logo and pen drawing at the top of the page |
| `src/logo.mjs` | The logo as pen strokes |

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
