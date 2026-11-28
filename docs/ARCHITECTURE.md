# Architecture

## From text to page
`scripts/pages.mjs` reads `content/` and writes every HTML page, the sitemap, the feed, `llms.txt` and `agents.txt`. Vite then bundles `src/` into `dist/`. There is no server and no client router. Each page is a full document that works without JavaScript, except the form and demonstrations.

## What runs in the browser
| File | Loaded | Does |
|---|---|---|
| `src/main.ts` | always | Menu, language list, frame protection, recovery after a release |
| `src/consent.ts` | always | Cookie choice, then first-party counts and Google Analytics |
| `src/backdrop.ts` | when idle | Background, WebGL 1, half size, 30 frames a second. Still for reduced motion, data saving or a slow device |
| `src/scene.ts`, `models.ts` | after load, pages with a model | Three.js models pinned to the text |
| `src/demos.ts` | pages with a demonstration | Product demonstrations |
| `src/lead.ts` | on first click | Discovery form |

Both WebGL surfaces recover when the browser takes the graphics away, including while the page waits behind Back.

## Other systems
The form and first-party counts go to `novaops.alilabsx.com/api/public`, the company console, which passes them to the private lead engine. If the console does not answer, the form offers email. `src/form.json` is the offline copy of the form.

## The client space
The client space is a private page for the people we invite, at `/client/`. It is not part of the marketing site and it does not run on this site's back end. The page holds no client data: it talks to the company console, and the console keeps that data on its own host.

The page asks search engines not to list it, and it loads no analytics code. The operator documentation for the client space is not public and lives in the private console repository.

The signing record dialog shows these rows: `Document`, `Signed by`, `Time, UTC`, `Document downloaded`, `Statement`, `Fingerprint`, `Network address (may be unavailable)` and `Browser`. `Document downloaded` is the signer's own last fetch of the document file, and it reads `Not recorded` when the engine holds no download time for that signer.

The client space is meant to be opened on its own. Inside a frame the page shows no sign-in form and opens no signing dialog, and it says "This space is meant to be opened on its own, not inside another site." That guard is JavaScript only: the host sends no `X-Frame-Options` and no content security policy header, and `frame-ancestors` cannot be set in a meta tag, so a framed copy of the page can still be loaded. The header at the host is the fix that closes it — see `docs/OPERATIONS.md`.

## Languages
English at the root, then `/ar/`, `/ur/` and `/zh/`. Articles are English only. Chinese uses a subset font. New characters need `scripts/subset-chinese.mjs` or an addition to the `alx-chinese-more` files.
