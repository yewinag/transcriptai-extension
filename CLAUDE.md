# TranscriptAI Chrome Extension — Instructions

Plan and phase status: `docs/development-plan.md`. Only build the phase that is approved. Do not start the next phase without product owner approval.

## Stack

React 19, TypeScript (strict), Vite 8 + CRXJS 3, Tailwind CSS v4, Manifest V3. Vitest for unit tests, Playwright for loading the built extension, oxlint.

## Layout

```
manifest.config.ts     buildManifest(websiteUrl): activeTab, YouTube content script, host access to the website only
src/background/        service worker: toolbar icon (show/hide panel, or open YouTube); makes all website requests
src/content/index.tsx  mounts the panel at the top of YouTube's right column (#secondary), in a shadow root
src/content/panel.css  Tailwind + tokens for the shadow root; pixel sizes because YouTube's root font is 10px
src/panel/             PanelRoot (video + open state), App (sign-in state), deps.ts, components/
                       (TranscriptWorkspace, LanguageSelector, TranscriptList, CopyTranscriptButton, GuestState, AccountView)
src/services/api.ts    panel -> background worker messages: session, transcript, translate
src/lib/website-api.ts background -> website /api/extension/* (login cookie + X-TranscriptAI-Extension header)
src/lib/               pure helpers (youtube, format, languages, messages) and page wrappers (browser.ts)
src/types/             video.ts mirrors the backend Transcript; session.ts mirrors /api/extension/session
tests/e2e/             Playwright: dist-e2e/ + fake YouTube page + stub website (support/stub-website.mjs)
```

## Rules

- Never put the backend API key in the extension. Backend access is only through the website's `/api/extension/*` routes (`fe/src/app/api/extension/`), which add the key. Only the background worker calls them.
- Users sign in on the website; the extension uses that login cookie. Guests see no transcript (sign-in message and a link to the support chat).
- Extension V1 is transcript and translation only. No AI features in the panel.
- No sample data: every transcript comes from the backend.
- Add a manifest permission only when an approved feature needs it; the e2e test checks the exact list.
- The e2e tests never load the real YouTube: they serve a fake watch page with `context.route`. Navigate tabs with Playwright (`page.goto`); tabs opened by the extension skip the route.
- Keep browser and page calls in `src/lib/browser.ts`, the content script and the background worker, not in components. Components get them through `PanelDeps`.
- The panel lives on youtube.com: no root-relative URLs (`/logo.svg` would be YouTube's), and only styles inside the shadow root.
- Use the token utilities (`bg-navy`, `bg-surface`, `bg-accent`, `text-muted`, `border-line`, `rounded-card`) instead of hex values.
- Logo files are the approved website assets; copy them, do not redraw or simplify them.

## Commands

```bash
npm install
npm run dev        # Vite dev server with hot reload; load dist/ unpacked in Chrome
npm run build      # typecheck + production build to dist/
npm run lint       # oxlint
npm test           # unit tests (Vitest)
npm run test:e2e   # builds dist-e2e/ (website = stub on :4020) and runs Playwright
```

`VITE_WEBSITE_URL` sets the website the extension calls and links to (default `http://localhost:3000`). It also sets the manifest's host access, so build once per environment.

Load in Chrome: `chrome://extensions` → Developer mode → Load unpacked → choose `dist/`. After each build, click reload on the extension and reload open YouTube tabs.
