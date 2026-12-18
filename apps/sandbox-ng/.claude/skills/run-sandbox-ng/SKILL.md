---
name: run-sandbox-ng
description: Build, run, test and drive the sandbox-ng Angular 22 kitchen-sink app (manual playground for @mono-magic/ng-mat atoms, molecules and Material 3 themes). Use when asked to start or serve sandbox-ng, screenshot it, click through its Atoms / Molecules / Theme routes, toggle dark mode, or check an ng-mat component change in a real browser.
---

Angular 22 standalone app on `@angular/build:dev-server`. Agent path: start the
dev server in the background, then pipe commands to the shared headless-Chromium
driver `tools/scripts/web-driver.mjs` (Playwright, one command per line on stdin,
`ok`/`FAIL` per line, exit 1 and `failure.png` on the first failure).

**All commands run from the repo root.**

## Prerequisites

Nothing to `apt-get`. `pnpm install` already done; the driver falls back to
`/opt/pw-browsers/chromium` automatically.

## Run (agent path)

```bash
pnpm nx serve sandbox-ng --outputStyle=stream > /tmp/ng.log 2>&1 &
timeout 180 bash -c 'until curl -sf http://localhost:4200/ >/dev/null; do sleep 2; done'
```

The first build takes about 5s. The log ends with `Local: http://localhost:4200/`.

```bash
SHOTS_DIR=/tmp/mm-shots node tools/scripts/web-driver.mjs <<'EOF'
nav http://localhost:4200/
wait-for [data-testid=ng-atoms-playground]
click button:has-text("Primary Action")
wait-for text=(1 taps)
click button:has-text("Primary Action")
wait-for text=(2 taps)
click text=Live Telemetry: OFF
wait-for text=Live Telemetry: ON
screenshot ng-atoms
click button:has-text("Dark Mode")
wait-for button:has-text("Light Mode")
click text=Molecules
wait-for [data-testid=ng-molecules-playground]
screenshot ng-molecules-dark
errors
EOF
```

Expected: every line `ok`, `errors` prints `(no errors)`. Screenshots go to
`$SHOTS_DIR` (default `/tmp/mm-shots`). Look at them.

Routes: `/atoms` (default redirect), `/molecules`, `/theme`. Header nav links
are plain `<a>`s: `click text=Theme` works. Page roots carry
`data-testid=ng-atoms-playground` / `ng-molecules-playground`.

Driver command reference: header of `tools/scripts/web-driver.mjs`, or the
table in `apps/showcase-portal/.claude/skills/run-showcase-portal/SKILL.md`.

Stop:

```bash
lsof -ti:4200 -sTCP:LISTEN | xargs -r kill
```

## Build & test

```bash
pnpm nx run-many -t build test -p sandbox-ng --outputStyle=static
```

Production build goes to `dist/apps/sandbox-ng/browser`. Expect 4 tests passing.

## Gotchas

- **Light mode looks unstyled, and that's the app, not the driver.** The ng-mat
  theme mixin (`libs/ui/ng-mat/src/theme/_index.scss`) emits `--mat-sys-*`
  tokens only under a palette class (`.azure-blue`, `.dark-theme`, …).
  `app.ts` adds `.dark-theme` for dark mode but applies no class for light, so
  the default view renders in serif fonts with bare buttons. Dark mode is fully
  themed. Compare in dark mode, or expect this baseline.
- **Back-to-back clicks can drop one.** Three immediate `click`s on
  "Primary Action" once gave `(2 taps)`. Assert each click with
  `wait-for text=(N taps)` (as above), not a single read at the end.
- **The dark-mode button's label flips.** It reads `Dark Mode` in light and
  `Light Mode` in dark. Select by whichever the current state shows.
- **Port 4200 already in use** from an earlier run makes `nx serve` fail. Run
  the stop command first.

## Troubleshooting

- **`Executable doesn't exist at /opt/pw-browsers/chromium_headless_shell-…`**:
  the repo's pinned Playwright wants a browser that isn't installed. The driver
  retries with `/opt/pw-browsers/chromium` by itself. Set `CHROMIUM_PATH` to
  override.
