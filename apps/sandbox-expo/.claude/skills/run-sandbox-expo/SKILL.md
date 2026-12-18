---
name: run-sandbox-expo
description: Build, run, test and drive the sandbox-expo Expo SDK 56 / expo-router app (@mono-magic/rn-paper playground) via its web target. Use when asked to start or serve sandbox-expo, screenshot it, click through its Atoms / Molecules / Theme tabs, switch its Material 3 palette, export the Android bundle, or check an rn-paper change in a running app.
---

React Native app (expo-router, react-native-web, Metro). There is no iOS or
Android emulator in the container, so the agent path is **Expo's web target**:
start Metro with `--web` in the background, then pipe commands to the shared
headless-Chromium driver `tools/scripts/web-driver.mjs` (one command per line
on stdin, `ok`/`FAIL` per line, exit 1 and `failure.png` on the first failure).
Use a phone-sized viewport.

**All commands run from the repo root.**

## Prerequisites

Nothing to `apt-get`. `pnpm install` already done.

## Run (agent path)

```bash
CI=1 EXPO_OFFLINE=1 pnpm nx serve sandbox-expo --outputStyle=stream > /tmp/expo.log 2>&1 &
timeout 240 bash -c 'until curl -sf http://localhost:8081/ >/dev/null; do sleep 2; done'
```

`serve` = `expo start --web --clear`. The first request triggers the bundle
(about 12s, 1300+ modules, log line `Web Bundled …`).

```bash
SHOTS_DIR=/tmp/mm-shots node tools/scripts/web-driver.mjs <<'EOF'
viewport 420 860
nav http://localhost:8081/
wait-for [data-testid=atoms-playground]
click text=Primary Action
wait-for text=(1 taps)
screenshot expo-atoms
click role=tab[name=/Molecules/]
sleep 1000
screenshot expo-molecules
click role=tab[name=/Theme/]
wait-for text=Active Material 3 Palette
click text=Violet / Orange
wait-for text=Current: light-theme
screenshot expo-theme-violet
errors
EOF
```

Expected: every line `ok`, `errors` prints `(no errors)`. Screenshots go to
`$SHOTS_DIR` (default `/tmp/mm-shots`). Look at them.

Routes: `/` (Atoms tab), `/molecules`, `/settings` (Theme tab); `nav` straight
to them works. Driver command reference: header of `tools/scripts/web-driver.mjs`.

Stop:

```bash
lsof -ti:8081 -sTCP:LISTEN | xargs -r kill
```

## Build & test

```bash
pnpm nx run-many -t test build -p sandbox-expo --outputStyle=static
```

Expect 4 tests (2 files). `build` is `expo export --platform android` →
`apps/sandbox-expo/dist/` (gitignored). It bundles JS only; no native toolchain
needed.

## Gotchas

- **`testID` becomes `data-testid` on web.** react-native-web renders
  `testID="atoms-playground"` as `data-testid`, so select with
  `[data-testid=…]`. Tabs are real `role=tab` elements named by their title.
- **Palette ids don't match chip labels.** Clicking "Violet / Orange (Light)"
  shows `Current: light-theme`, not "violet". Assert on the id.
- **Icons show as words right after load** ("check", "widgets", "palette").
  The `Material Icons` font finishes loading about 1.5s after first render, so
  add `sleep 1500` before a screenshot that should show icons. Check with
  `eval [...document.fonts].map(f=>f.family+':'+f.status).join()`.
- **Checking a box for horizontal overflow:** measure that box, not the whole
  page (react-native-web always has about a dozen harmlessly clipped elements). For the
  palette card:
  `eval (()=>{const t=[...document.querySelectorAll('div')].find(d=>d.textContent.startsWith('Active Material 3 Palette')&&d.scrollWidth>d.clientWidth);return t?{client:t.clientWidth,scroll:t.scrollWidth}:null})()`
  prints `null` when nothing overflows. Wrapping `MagicChip` (or any wrapping
  row) in a `flexDirection: 'row'` parent defeats its wrap: React Native
  defaults `flexShrink` to 0.
- **`CI=1` matters.** Without it `expo start` expects an interactive TTY. With it
  Metro prints "reloads are disabled", so **edits are not picked up: stop and
  restart the server** before re-checking a change.
- **`EXPO_OFFLINE=1`** stops Expo calling `api.expo.dev` / `cdp.expo.dev`,
  which this container's proxy blocks (HTTP 403 noise).
- **`ERROR … installing React Native DevTools`** appears in the log on every
  start (its Electron helper refuses to run as root without `--no-sandbox`).
  Harmless; the web bundle still serves.

## Troubleshooting

- **`Executable doesn't exist at /opt/pw-browsers/chromium_headless_shell-…`**:
  the driver retries with `/opt/pw-browsers/chromium` automatically
  (`CHROMIUM_PATH` overrides).
