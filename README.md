# danno.fyi

Source for danno.fyi, Danno's personal site. Vite build, deployed to Vercel (project danno-fyi).

- `/` is the landing page: index.html, src/main.js, src/home.css, src/field.js (Three.js background), src/kbar.js (⌘K menu).
- `/build` is the "build your own site" page: build/index.html, src/build.js, src/build.css, and src/build-prompt.md (the prompt visitors copy).
- `demo-site/` is a copy of the public starter (github.com/dannomayernotabot/personal-site-starter). scripts/build-demos.mjs builds each of its four looks into dist/build/demo/<look>/ for the live previews on /build.
- scripts/fetch-assets.mjs downloads the photo into public/ at build time.

Run it: `npm install && npm run dev`. Build: `npm run build` (output in dist/).
