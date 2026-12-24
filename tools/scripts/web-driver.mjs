#!/usr/bin/env node
// Headless-Chromium driver for the mono-magic web apps (showcase-portal,
// sandbox-ng, sandbox-expo --web). Agent tooling, used by the
// apps/*/.claude/skills/run-*/SKILL.md skills.
//
// Usage: pipe one command per line on stdin.
//
//   node tools/scripts/web-driver.mjs <<'EOF'
//   nav http://localhost:5173/
//   wait-for text=Coverage
//   screenshot home
//   errors
//   EOF
//
// Commands (selectors are Playwright selectors: css, text=..., role=...):
//   nav <url>                 goto + wait for 'load'
//   wait-for <selector>       wait until visible (30s)
//   click <selector>          click first match
//   fill <selector> <value>   fill an input (fires React/Angular input events)
//                             selector with spaces: fill <selector> :: <value>
//   press <key>               keyboard press, e.g. Enter, Tab, Escape
//   text <selector>           print innerText of first match
//   count <selector>          print number of matches
//   eval <js expression>      evaluate in page, print JSON result
//   viewport <w> <h>          resize viewport (default 1280x800)
//   sleep <ms>                fixed wait (prefer wait-for)
//   screenshot [name]         full-page PNG -> $SHOTS_DIR/<name>.png
//   shot-el <selector> [name] element-only PNG (same ' :: ' rule as fill)
//   errors                    print console errors + uncaught page errors so far
//   # comment / blank lines   ignored
//
// Env: SHOTS_DIR (default /tmp/mm-shots), DPR (default 1), HEADED=1.
// Exit code 1 on the first failing command (after a failure screenshot).

import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { chromium } from "playwright";

const SHOTS_DIR = process.env.SHOTS_DIR || "/tmp/mm-shots";
const FALLBACK_CHROME = "/opt/pw-browsers/chromium";
mkdirSync(SHOTS_DIR, { recursive: true });

async function launch() {
  const opts = { headless: !process.env.HEADED, args: ["--no-sandbox"] };
  try {
    return await chromium.launch(opts);
  } catch (err) {
    // The workspace pins playwright@1.65, whose bundled browser revision is
    // often not the one installed on the machine. Fall back to a system build.
    if (!/Executable doesn't exist/.test(String(err))) throw err;
    const executablePath = process.env.CHROMIUM_PATH || FALLBACK_CHROME;
    console.error(`[driver] bundled browser missing, using ${executablePath}`);
    return chromium.launch({ ...opts, executablePath });
  }
}

const browser = await launch();
const context = await browser.newContext({
  viewport: { width: 1280, height: 800 },
  deviceScaleFactor: Number(process.env.DPR || 1),
});
const page = await context.newPage();
const errors = [];
page.on(
  "console",
  (m) => m.type() === "error" && errors.push(`console: ${m.text()}`),
);
page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
page.on(
  "response",
  (r) => r.status() >= 400 && errors.push(`http ${r.status()}: ${r.url()}`),
);

let shotN = 0;
const shotPath = (name) => join(SHOTS_DIR, `${name || `shot-${++shotN}`}.png`);
const first = (sel) => page.locator(sel).first();
// "<selector> :: <value>" when the selector contains spaces, else first space.
const splitArg = (s) => {
  const i = s.indexOf(" :: ");
  return i < 0 ? splitOnce(s) : [s.slice(0, i), s.slice(i + 4)];
};
const splitOnce = (s) => {
  const i = s.indexOf(" ");
  return i < 0 ? [s, ""] : [s.slice(0, i), s.slice(i + 1)];
};

const handlers = {
  nav: async (url) => {
    await page.goto(url, { waitUntil: "load", timeout: 60_000 });
    return page.url();
  },
  "wait-for": (sel) =>
    first(sel).waitFor({ state: "visible", timeout: 30_000 }),
  click: (sel) => first(sel).click({ timeout: 15_000 }),
  fill: (rest) => {
    const [sel, value] = splitArg(rest);
    return first(sel).fill(value, { timeout: 15_000 });
  },
  press: (key) => page.keyboard.press(key),
  text: async (sel) => (await first(sel).innerText({ timeout: 15_000 })).trim(),
  count: async (sel) => String(await page.locator(sel).count()),
  eval: async (js) => JSON.stringify(await page.evaluate(js)),
  viewport: (rest) => {
    const [w, h] = rest.split(/\s+/).map(Number);
    return page.setViewportSize({ width: w, height: h });
  },
  sleep: (ms) => page.waitForTimeout(Number(ms)),
  screenshot: async (name) => {
    const p = shotPath(name);
    await page.screenshot({ path: p, fullPage: true });
    return p;
  },
  "shot-el": async (rest) => {
    const [sel, name] = splitArg(rest);
    const p = shotPath(name);
    await first(sel).screenshot({ path: p });
    return p;
  },
  errors: async () => (errors.length ? errors.join("\n") : "(no errors)"),
};

let failed = false;
const rl = createInterface({ input: process.stdin });
for await (const raw of rl) {
  const line = raw.trim();
  if (!line || line.startsWith("#")) continue;
  const [cmd, rest] = splitOnce(line);
  const fn = handlers[cmd];
  try {
    if (!fn) throw new Error(`unknown command '${cmd}'`);
    const out = await fn(rest);
    console.log(
      `ok   ${line}${typeof out === "string" && out ? `\n     ${out.replace(/\n/g, "\n     ")}` : ""}`,
    );
  } catch (err) {
    console.log(
      `FAIL ${line}\n     ${String(err.message || err).split("\n")[0]}`,
    );
    await page
      .screenshot({ path: shotPath("failure"), fullPage: true })
      .catch(() => undefined);
    failed = true;
    break;
  }
}
await browser.close();
process.exit(failed ? 1 : 0);
