# Comic intro

`/intro` is the 3D comic book opening, ported from the separate Intro_yuvaan27 Vite project.

- `lib/intro.ts` holds the gate. The first visit to `/` in a browser session goes to `/intro`; leaving the intro sets `yuvaan_intro_seen` in session storage. Other pages, `/?event=` links, crawlers and browsers with storage or scripts disabled go straight to the site.
- `app/intro/IntroExperience.tsx` owns the canvas, loading screen and overlay. Without WebGL, if the scene fails to start, or if the graphics context is lost for three seconds, it opens the homepage.
- `app/intro/preloadHome.ts` fetches the homepage hero images once the visitor starts scrolling. It does nothing on data saver or 2G.

## Scene

Everything is in `app/intro/book/`.

- `ComicBookExperience.js` runs the scroll timeline. `CONFIG.stages` sets the chapters; `TURN` sets page-turn length and `PULL` how far the camera backs off during a turn. `_cornerDistance` keeps every page corner in view, so check it if the book size or field of view changes. Scroll length is the `.track` height in `intro.module.css`.
- `focus` is 1 while the book is open. It dims the room and stops the monitor alert, sparks and embers.
- `burst.js` draws the print-style shockwave behind the book when it rises and when it closes. `burstSpread` moves it outwards and `burstAmt` fades it, both from the scroll timeline, so it runs backwards cleanly. The book is drawn after it, which keeps the cover in front.
- The canvas starts at the screen's own sharpness. If more than 12% of frames run late it lowers resolution in steps, down to `CONFIG.render.minDPR`. `_warmUp` draws every effect once behind the loading screen so nothing compiles mid-scroll.
- `environment.js` builds the room. `addHotspot` makes an object clickable and `activate` sets its reaction: the lamp switches off, the monitor changes screen, the mug steams and the headphones toggle sound.
- `sound.js` generates every sound in the browser, so there are no audio files. Sound is off until the visitor turns it on, and the choice is remembered.

## Comic pages

`scripts/intro-pages.mjs` draws pages 1 to 4 and writes them to `public/intro/pages/`. Run `node scripts/intro-pages.mjs` for all of them or add a page number for one. It needs the backend dependencies, a Chromium (`CHROME_PATH`) and a connection for the fonts. To use other artwork, replace the files with images of the same shape (1024 × 1448). Update `STORY` in `IntroExperience.tsx` too, since screen readers use it.
