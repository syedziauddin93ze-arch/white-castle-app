# White Castle (home app)

A static web app (no build step) installed on iPhone as a home-screen app (PWA).

## Install on iPhone
Open the site URL in **Safari** > Share > **Add to Home Screen**.

## Deploy a change
Edit the file you need under `js/` or `css/` (see ARCHITECTURE.md), or `index.html` (and assets under `tex/`), commit, and push/merge to `main`.
GitHub Actions publishes it to Pages in about a minute. The installed app fetches the new
`index.html` the next time it is opened (network-first service worker, see `sw.js`);
textures and models are cached and refreshed in the background.
If a change doesn't show, fully close the app (swipe up) and open it again.

## Layout (kept Capacitor-friendly)
- `index.html`: markup and script tags; `js/` and `css/`: the app split into modules (see ARCHITECTURE.md), `tex/`: textures, HDRIs, glTF models, `tex/vendor/`: three.js r128 + GLTFLoader (self-hosted, works offline)
- `manifest.webmanifest`, `icons/`, `sw.js`: PWA pieces
- Paths are all relative, so the same folder can later be wrapped with Capacitor.
- Fonts still load from Google Fonts (cached by the service worker after first visit).
