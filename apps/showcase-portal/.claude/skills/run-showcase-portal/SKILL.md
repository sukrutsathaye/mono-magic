---
name: run-showcase-portal
description: Build, run, test and drive the showcase-portal React/Vite app (GitHub Pages portal for Storybooks + coverage explorer). Use when asked to start or serve showcase-portal, take a screenshot of it, click through its Showcases / Coverage Report / Project Graph views, toggle its theme, or verify a UI change in the real running app.
---

React 19 + Vite 8 SPA built from `@mono-magic/react-mui` organisms. Agent path:
start the Vite dev server in the background, then pipe commands to the shared
headless-Chromium driver `tools/scripts/web-driver.mjs` (Playwright). The driver
is a stdin script: one command per line, prints `ok`/`FAIL` per line, exits 1 on
the first failure and saves `failure.png`.

**All commands run from the repo root** (`pnpm nx` needs it; the driver path is
root-relative).

## Prerequisites

Nothing to `apt-get`. `pnpm install` already done; Chromium is at
`/opt/pw-browsers/chromium` (the driver falls back to it automatically).

## Run (agent path)

```bash
pnpm nx serve showcase-portal --outputStyle=stream > /tmp/portal.log 2>&1 &
timeout 120 bash -c 'until curl -sf http://localhost:5173/ >/dev/null; do sleep 1; done'
```

```bash
SHOTS_DIR=/tmp/mm-shots node tools/scripts/web-driver.mjs <<'EOF'
nav http://localhost:5173/
wait-for text=Polyglot UI Showcases
fill input[placeholder="Search showcases..."] :: svelte
click button:has-text("Search")
sleep 300
count text=Open Storybook
screenshot portal-showcases
click text=Coverage Report
wait-for text=% Lines
click [aria-label^="Theme mode"]
click [aria-label^="Theme mode"]
eval document.querySelector('[data-testid=showcase-portal-root]').dataset.themeMode
screenshot portal-coverage-dark
errors
EOF
```

Expected: `count` prints `1`, `eval` prints `"dark"`. Screenshots land in
`$SHOTS_DIR` (default `/tmp/mm-shots/<name>.png`). Open them with the Read tool
and actually look.

Driver commands (full list in the header of `tools/scripts/web-driver.mjs`):

| command                                      | does                                                                                    |
| -------------------------------------------- | --------------------------------------------------------------------------------------- |
| `nav <url>`                                  | goto, wait for load                                                                     |
| `wait-for <sel>`                             | wait until visible (30s). Selectors are Playwright: css, `text=…`, `role=tab[name=/X/]` |
| `click <sel>` / `press <key>`                | input                                                                                   |
| `fill <sel> <value>`                         | fills via real input events. If the selector has spaces: `fill <sel> :: <value>`        |
| `text <sel>` / `count <sel>` / `eval <js>`   | read state                                                                              |
| `viewport <w> <h>`                           | resize (default 1280x800)                                                               |
| `screenshot [name]` / `shot-el <sel> [name]` | PNG to `$SHOTS_DIR`                                                                     |
| `errors`                                     | console errors, uncaught exceptions, HTTP >= 400 seen so far                            |

Views are hash routes: `#/showcases`, `#/coverage`, `#/graph`. Navigate straight
to one with `nav http://localhost:5173/#/coverage`.

Stop:

```bash
lsof -ti:5173 -sTCP:LISTEN | xargs -r kill
```

## Build & test

```bash
pnpm nx run-many -t build test -p showcase-portal --outputStyle=static
```

Output: `dist/apps/showcase-portal/`. Expect 5 tests passing (coverage threshold 80%).

## Gotchas

- **Dev mode uses the fallback manifest.** `./portal-manifest.json` only exists in
  the assembled Pages bundle. In dev, Vite's SPA fallback answers it with
  `index.html` (HTTP 200, `text/html`), the JSON parse fails, and the app shows
  `DEFAULT_PORTAL_MANIFEST` (footer reads `Manifest: local-dev`: 6 showcases,
  3 coverage rows). To test against real data, the full `assemble-pages` flow
  is needed; it builds every Storybook and is slow.
- **The Project Graph iframe is fake in dev.** `./graph/index.html` also falls
  back to the portal's own `index.html`, so the iframe renders the portal inside
  itself. Only `assemble-pages` output has the real Nx graph.
- **`errors` always shows one 404.** That's Chromium's automatic `/favicon.ico`
  (the app has none). Ignore it. Anything else is real.
- **Theme toggle cycles system → light → dark.** It's one icon button labelled
  `Theme mode: <current>`. Two clicks from a fresh load reach dark.
- **Without `--outputStyle=stream`, the backgrounded `nx serve` log stays empty**
  (Nx buffers non-TTY output). The server still comes up. Poll the port, not the log.

## Troubleshooting

- **`Executable doesn't exist at /opt/pw-browsers/chromium_headless_shell-1255/...`**:
  the workspace pins `playwright@1.65`, which wants a browser revision that isn't
  installed. The driver catches this and relaunches with `/opt/pw-browsers/chromium`
  (prints `[driver] bundled browser missing, …`). Override with `CHROMIUM_PATH=`.
- **`Unexpected token "" while parsing css selector`** on `fill`: the selector has
  a space and got split. Use `fill <selector> :: <value>`.
