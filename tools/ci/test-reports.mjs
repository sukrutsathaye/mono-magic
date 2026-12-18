#!/usr/bin/env node
/**
 * Polyglot unit & integration test reports for the GitHub Pages portal.
 *
 * Every non-UI library (data-access, utils, features, interfaces) gets the same
 * report, whatever its language: a static `index.html` with test counts, the
 * coverage summary, a per-file coverage table and every test case, plus the
 * language's own line-by-line coverage HTML under `coverage/`.
 *
 *   node tools/ci/test-reports.mjs discover [--affected --base <sha> --head <sha>] [--full]
 *   node tools/ci/test-reports.mjs run <project> [--kind unit|integration] [--out <dir>]
 *   node tools/ci/test-reports.mjs run-lang <ts|py|go|rust> [--projects a,b] [--out <dir>]
 *
 * Output layout (default `dist/storybook-pages/reports`):
 *   `<out>/<project>/<kind>/index.html`, `report.json`, `coverage/` (native HTML).
 *
 * Runners: Vitest V8 (JUnit + istanbul HTML), pytest-cov (JUnit + coverage.py
 * HTML), `go test -json` + `go tool cover -html`, `cargo llvm-cov` (libtest
 * output + LCOV + HTML). Commands are spawned with argument arrays, never via
 * a shell, and every value written into HTML is escaped.
 */

import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  parseGoCoverProfile,
  parseLcovCoverage,
  parsePytestCoverage,
  parseVitestCoverage,
} from './coverage-parsers.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const WORKSPACE_ROOT = resolve(__dirname, '../..');
const DEFAULT_OUT_DIR = join(WORKSPACE_ROOT, 'dist/storybook-pages/reports');

/** Languages that produce a report, mapped to the runner shown on cards. */
export const REPORT_RUNNERS = {
  ts: 'Vitest V8',
  py: 'pytest-cov',
  go: 'go test -cover',
  rust: 'cargo llvm-cov',
};

/** Domains whose libraries must reach 90% line coverage instead of 80%. */
const STRICT_DOMAINS = new Set(['utils']);

// ---------------------------------------------------------------------------
// Discovery (Nx project graph)
// ---------------------------------------------------------------------------

/**
 * Read the language from a project's `lang:*` tag.
 *
 * @param {string[]} tags
 * @returns {string}
 */
export function langFromTags(tags = []) {
  const tag = tags.find((t) => t.startsWith('lang:'));
  return tag ? tag.slice('lang:'.length) : 'ts';
}

/**
 * Select the projects that get a test report from Nx graph nodes: libraries
 * under `libs/` with a `test` target in a reported language, excluding UI
 * libraries that already publish Storybook/Widgetbook coverage.
 *
 * @param {Record<string, { name?: string, data: { root: string, tags?: string[], targets?: Record<string, unknown> } }>} nodes
 * @returns {Array<{ name: string, root: string, domain: string, lang: string, tags: string[], hasIntegration: boolean, threshold: number }>}
 */
export function selectReportProjects(nodes) {
  const projects = [];
  for (const [name, node] of Object.entries(nodes ?? {})) {
    const data = node?.data ?? {};
    const root = data.root ?? '';
    const targets = data.targets ?? {};
    if (!root.startsWith('libs/') || !targets.test) continue;
    if (targets['build-storybook'] || targets['build-widgetbook']) continue;
    const tags = data.tags ?? [];
    const lang = langFromTags(tags);
    if (!REPORT_RUNNERS[lang]) continue;
    const domain = root.split('/')[1] ?? 'libs';
    projects.push({
      name,
      root,
      domain,
      lang,
      tags,
      hasIntegration: Boolean(targets['test-integration']),
      threshold: STRICT_DOMAINS.has(domain) ? 90 : 80,
    });
  }
  return projects.sort((a, b) => a.name.localeCompare(b.name));
}

/**
 * Load the Nx project graph (one `nx graph --file` call, no per-project spawns).
 *
 * @returns {Record<string, any>} graph nodes keyed by project name
 */
function loadGraphNodes() {
  const graphFile = join(tmpdir(), `mm-test-reports-graph-${process.pid}.json`);
  run('pnpm', ['exec', 'nx', 'graph', `--file=${graphFile}`], {
    cwd: WORKSPACE_ROOT,
    capture: true,
    echo: false,
    check: true,
  });
  const nodes = JSON.parse(readFileSync(graphFile, 'utf8')).graph?.nodes ?? {};
  rmSync(graphFile, { force: true });
  return nodes;
}

/**
 * Discover every reportable project in the workspace.
 *
 * @returns {ReturnType<typeof selectReportProjects>}
 */
export function discoverReportProjects() {
  return selectReportProjects(loadGraphNodes()).map((p) => ({
    ...p,
    packageName: resolvePackageName(join(WORKSPACE_ROOT, p.root), p.name),
  }));
}

/**
 * Best-effort package name from package.json, pyproject.toml, Cargo.toml or go.mod.
 *
 * @param {string} absRoot
 * @param {string} fallback
 * @returns {string}
 */
export function resolvePackageName(absRoot, fallback) {
  const pkg = readJson(join(absRoot, 'package.json'));
  if (typeof pkg?.name === 'string') return pkg.name;
  for (const [file, key] of [
    ['pyproject.toml', 'name'],
    ['Cargo.toml', 'name'],
    ['go.mod', 'module'],
  ]) {
    const value = readFirstAssignment(join(absRoot, file), key);
    if (value) return value;
  }
  return fallback;
}

/**
 * Read the first `key = "value"` (TOML) or `key value` (go.mod) line of a file.
 *
 * @param {string} filePath
 * @param {string} key
 * @returns {string | null}
 */
function readFirstAssignment(filePath, key) {
  if (!existsSync(filePath)) return null;
  for (const rawLine of readFileSync(filePath, 'utf8').split('\n')) {
    const line = rawLine.trim();
    if (!line.startsWith(`${key} `) && !line.startsWith(`${key}=`)) continue;
    const value = line.slice(key.length).trim();
    const unassigned = value.startsWith('=') ? value.slice(1).trim() : value;
    return unquote(unassigned) || null;
  }
  return null;
}

/**
 * Strip one pair of surrounding double quotes.
 *
 * @param {string} value
 * @returns {string}
 */
function unquote(value) {
  return value.length >= 2 && value.startsWith('"') && value.endsWith('"')
    ? value.slice(1, -1)
    : value;
}

// ---------------------------------------------------------------------------
// Test result parsers
// ---------------------------------------------------------------------------

/**
 * @typedef {{ suite: string, name: string, status: 'passed' | 'failed' | 'skipped', durationMs: number | null, message?: string }} TestCase
 */

/**
 * Parse the attributes of one XML start tag body (`name="a" time="1"`).
 * Linear scanner, no regular expressions.
 *
 * @param {string} body
 * @returns {Record<string, string>}
 */
export function parseXmlAttributes(body) {
  const attrs = {};
  let i = 0;
  while (i < body.length) {
    while (i < body.length && ' \t\r\n/'.includes(body[i])) i += 1;
    const eq = body.indexOf('=', i);
    if (eq === -1) break;
    const key = body.slice(i, eq).trim();
    const quote = body[eq + 1];
    if (quote !== '"' && quote !== "'") break;
    const end = body.indexOf(quote, eq + 2);
    if (end === -1) break;
    attrs[key] = decodeXmlEntities(body.slice(eq + 2, end));
    i = end + 1;
  }
  return attrs;
}

/**
 * Decode the five predefined XML entities plus numeric character references.
 *
 * @param {string} text
 * @returns {string}
 */
export function decodeXmlEntities(text) {
  let out = '';
  let i = 0;
  while (i < text.length) {
    const amp = text.indexOf('&', i);
    if (amp === -1) {
      out += text.slice(i);
      break;
    }
    out += text.slice(i, amp);
    const semi = text.indexOf(';', amp);
    if (semi === -1 || semi - amp > 10) {
      out += '&';
      i = amp + 1;
      continue;
    }
    const entity = text.slice(amp + 1, semi);
    const named = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }[entity];
    if (named) {
      out += named;
    } else if (entity.startsWith('#')) {
      const hex = entity[1] === 'x' || entity[1] === 'X';
      const code = Number.parseInt(entity.slice(hex ? 2 : 1), hex ? 16 : 10);
      out +=
        Number.isFinite(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : '';
    } else {
      out += text.slice(amp, semi + 1);
    }
    i = semi + 1;
  }
  return out;
}

/**
 * Parse JUnit XML (Vitest `--reporter=junit`, pytest `--junitxml`).
 *
 * @param {string} xml
 * @returns {TestCase[]}
 */
export function parseJunitXml(xml) {
  const cases = [];
  if (typeof xml !== 'string') return cases;
  let pos = 0;
  while (true) {
    const start = xml.indexOf('<testcase', pos);
    if (start === -1) break;
    const tagEnd = xml.indexOf('>', start);
    if (tagEnd === -1) break;
    const selfClosing = xml[tagEnd - 1] === '/';
    const attrs = parseXmlAttributes(
      xml.slice(start + '<testcase'.length, selfClosing ? tagEnd - 1 : tagEnd),
    );
    let inner = '';
    pos = tagEnd + 1;
    if (!selfClosing) {
      const close = xml.indexOf('</testcase>', pos);
      inner = close === -1 ? '' : xml.slice(pos, close);
      pos = close === -1 ? xml.length : close + '</testcase>'.length;
    }
    let status = 'passed';
    let message;
    for (const [tag, kind] of [
      ['<failure', 'failed'],
      ['<error', 'failed'],
      ['<skipped', 'skipped'],
    ]) {
      const at = inner.indexOf(tag);
      if (at === -1) continue;
      status = kind;
      const end = inner.indexOf('>', at);
      const childAttrs = parseXmlAttributes(
        inner.slice(at + tag.length, end === -1 ? inner.length : end),
      );
      message = childAttrs.message;
      break;
    }
    const seconds = Number.parseFloat(attrs.time ?? '');
    cases.push({
      suite: attrs.classname ?? '',
      name: attrs.name ?? '(unnamed)',
      status,
      durationMs: Number.isFinite(seconds) ? Math.round(seconds * 1000) : null,
      ...(message ? { message } : {}),
    });
  }
  return cases;
}

/**
 * Parse `go test -json` event lines into test cases (package-level events ignored).
 *
 * @param {string} text
 * @returns {TestCase[]}
 */
export function parseGoTestJson(text) {
  const cases = [];
  for (const line of String(text ?? '').split('\n')) {
    if (!line.startsWith('{')) continue;
    let event;
    try {
      event = JSON.parse(line);
    } catch {
      continue;
    }
    if (!event.Test || !['pass', 'fail', 'skip'].includes(event.Action)) continue;
    cases.push({
      suite: event.Package ?? '',
      name: event.Test,
      status: event.Action === 'pass' ? 'passed' : event.Action === 'fail' ? 'failed' : 'skipped',
      durationMs: typeof event.Elapsed === 'number' ? Math.round(event.Elapsed * 1000) : null,
    });
  }
  return cases;
}

/**
 * Parse libtest output (`test a::b ... ok|FAILED|ignored`) from `cargo test`.
 * Doc tests (`src/lib.rs - item (line 3)`) are grouped under the `doctest` suite.
 *
 * @param {string} text
 * @returns {TestCase[]}
 */
export function parseCargoTestOutput(text) {
  const cases = [];
  const outcomes = { ok: 'passed', FAILED: 'failed', ignored: 'skipped' };
  for (const rawLine of String(text ?? '').split('\n')) {
    const line = rawLine.trimEnd();
    if (!line.startsWith('test ')) continue;
    const sep = line.lastIndexOf(' ... ');
    if (sep === -1) continue;
    const word = line.slice(sep + 5).split(' ')[0];
    const outcome = word.endsWith(',') ? word.slice(0, -1) : word;
    const status = outcomes[outcome];
    if (!status) continue;
    const fullName = line.slice(5, sep);
    const isDoc = fullName.includes(' - ');
    const split = isDoc ? -1 : fullName.lastIndexOf('::');
    cases.push({
      suite: isDoc ? 'doctest' : split === -1 ? '' : fullName.slice(0, split),
      name: isDoc || split === -1 ? fullName : fullName.slice(split + 2),
      status,
      durationMs: null,
    });
  }
  return cases;
}

/**
 * Count test outcomes.
 *
 * @param {TestCase[]} cases
 */
export function summarizeTests(cases) {
  const totals = { total: cases.length, passed: 0, failed: 0, skipped: 0 };
  for (const c of cases) totals[c.status] += 1;
  return totals;
}

// ---------------------------------------------------------------------------
// HTML rendering
// ---------------------------------------------------------------------------

/**
 * Escape text for HTML element and attribute contexts.
 *
 * @param {unknown} value
 * @returns {string}
 */
export function escapeHtml(value) {
  let out = '';
  for (const ch of String(value ?? '')) {
    out += { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch] ?? ch;
  }
  return out;
}

/**
 * Format a coverage percentage, or an em dash when unknown.
 *
 * @param {number | null | undefined} value
 */
function fmtPct(value) {
  return typeof value === 'number' ? `${value.toFixed(1)}%` : '—';
}

/**
 * Render the self-contained report page.
 *
 * @param {{ project: string, packageName: string, kind: 'unit' | 'integration', runner: string, threshold: number,
 *   tests: TestCase[], coverage: { summary: Record<string, number>, files: Array<Record<string, any>> } | null,
 *   nativeCoverageHref: string | null, generatedAt: string, commitSha?: string, exitCode: number, branchesTracked: boolean, functionsTracked: boolean }} report
 * @returns {string}
 */
export function renderReportHtml(report) {
  const totals = summarizeTests(report.tests);
  const title = `${report.project} · ${report.kind === 'unit' ? 'Unit' : 'Integration'} test report`;
  const lines = report.coverage?.summary?.lines;
  const branches = report.branchesTracked ? report.coverage?.summary?.branches : null;
  const ok = report.exitCode === 0 && totals.failed === 0;
  const tile = (label, value, tone = '') =>
    `<div class="tile ${tone}"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong></div>`;
  const tone = (value) =>
    typeof value !== 'number' ? '' : value >= report.threshold ? 'good' : 'warn';

  const fileRows = (report.coverage?.files ?? [])
    .map(
      (f) =>
        `<tr><td class="path">${escapeHtml(f.file)}</td><td class="${tone(f.lines)}">${fmtPct(f.lines)}</td>` +
        `<td>${report.branchesTracked ? fmtPct(f.branches) : '—'}</td><td>${report.functionsTracked ? fmtPct(f.functions) : '—'}</td>` +
        `<td class="path">${escapeHtml(f.uncoveredLines ?? '')}</td></tr>`,
    )
    .join('\n');

  const suites = new Map();
  for (const c of report.tests) {
    if (!suites.has(c.suite)) suites.set(c.suite, []);
    suites.get(c.suite).push(c);
  }
  const suiteBlocks = [...suites.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([suite, cases]) => {
      const failed = cases.some((c) => c.status === 'failed');
      const rows = cases
        .map(
          (c) =>
            `<li class="${c.status}"><span class="chip">${c.status}</span>${escapeHtml(c.name)}` +
            `${c.durationMs != null ? `<small>${c.durationMs} ms</small>` : ''}` +
            `${c.message ? `<pre>${escapeHtml(c.message)}</pre>` : ''}</li>`,
        )
        .join('\n');
      return `<details${failed ? ' open' : ''}><summary>${escapeHtml(suite || '(root)')} <small>${cases.length} tests</small></summary><ul>${rows}</ul></details>`;
    })
    .join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<style>
:root{color-scheme:light dark;--bg:#f7f7fb;--fg:#1c1b22;--muted:#5f5c6b;--card:#fff;--line:#e2e0ea;--good:#1b7f4b;--warn:#a15c00;--bad:#b3261e;--accent:#5b4bd6}
@media (prefers-color-scheme:dark){:root{--bg:#121118;--fg:#ece9f5;--muted:#a7a3b5;--card:#1c1b24;--line:#2e2c3a;--good:#6fd39b;--warn:#f0b35a;--bad:#ff8a80;--accent:#a99cff}}
*{box-sizing:border-box}body{margin:0;font:15px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif;background:var(--bg);color:var(--fg)}
main{max-width:1100px;margin:0 auto;padding:32px 20px 64px}a{color:var(--accent)}
header p{color:var(--muted);margin:4px 0 0}h1{margin:0;font-size:26px}h2{margin:36px 0 12px;font-size:18px}
.status{display:inline-block;padding:2px 10px;border-radius:99px;font-size:13px;font-weight:600;margin-left:8px;vertical-align:middle}
.status.ok{background:color-mix(in srgb,var(--good) 18%,transparent);color:var(--good)}.status.fail{background:color-mix(in srgb,var(--bad) 18%,transparent);color:var(--bad)}
.tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin-top:24px}
.tile{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:14px 16px}.tile span{display:block;color:var(--muted);font-size:13px}.tile strong{font-size:24px}
.tile.good strong,td.good{color:var(--good)}.tile.warn strong,td.warn{color:var(--warn)}.tile.bad strong{color:var(--bad)}
.links{margin-top:18px;display:flex;gap:16px;flex-wrap:wrap}
table{width:100%;border-collapse:collapse;background:var(--card);border:1px solid var(--line);border-radius:12px;overflow:hidden}
th,td{text-align:left;padding:8px 12px;border-bottom:1px solid var(--line);font-size:14px}th{color:var(--muted);font-weight:600}
td.path{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:13px;word-break:break-all}
details{background:var(--card);border:1px solid var(--line);border-radius:12px;margin-bottom:8px;padding:10px 14px}summary{cursor:pointer;font-weight:600}summary small,li small{color:var(--muted);font-weight:400;margin-left:8px}
ul{list-style:none;padding:0;margin:8px 0 0}li{padding:4px 0;border-top:1px solid var(--line)}
.chip{display:inline-block;min-width:62px;text-align:center;font-size:12px;border-radius:6px;padding:0 6px;margin-right:10px}
li.passed .chip{color:var(--good);border:1px solid var(--good)}li.failed .chip{color:var(--bad);border:1px solid var(--bad)}li.skipped .chip{color:var(--muted);border:1px solid var(--line)}
pre{white-space:pre-wrap;color:var(--bad);margin:6px 0 0;font-size:12px}
</style>
</head>
<body>
<main>
<header>
<h1>${escapeHtml(title)}<span class="status ${ok ? 'ok' : 'fail'}">${ok ? 'passing' : 'failing'}</span></h1>
<p>${escapeHtml(report.packageName)} · ${escapeHtml(report.runner)} · generated ${escapeHtml(report.generatedAt)}${report.commitSha ? ` · ${escapeHtml(report.commitSha.slice(0, 7))}` : ''}</p>
</header>
<section class="tiles">
${tile('Tests', String(totals.total))}
${tile('Passed', String(totals.passed), totals.passed ? 'good' : '')}
${tile('Failed', String(totals.failed), totals.failed ? 'bad' : '')}
${tile('Skipped', String(totals.skipped))}
${tile('Lines', fmtPct(lines), tone(lines))}
${tile('Branches', report.branchesTracked ? fmtPct(branches) : 'n/a', tone(branches))}
</section>
<nav class="links">
${report.nativeCoverageHref ? `<a href="${escapeHtml(report.nativeCoverageHref)}">Line-by-line coverage →</a>` : ''}
<a href="../../../#/libraries">← Back to The Magic Atlas</a>
</nav>
<h2>Coverage by file <small>(target ${report.threshold}% lines)</small></h2>
${fileRows ? `<table><thead><tr><th>File</th><th>Lines</th><th>Branches</th><th>Functions</th><th>Uncovered lines</th></tr></thead><tbody>${fileRows}</tbody></table>` : '<p>Coverage is not measured here: no library code ran in this suite (integration specs that call the service directly). The unit test report has the coverage.</p>'}
<h2>Test cases</h2>
${suiteBlocks || '<p>No test cases were reported.</p>'}
</main>
</body>
</html>
`;
}

// ---------------------------------------------------------------------------
// Runners
// ---------------------------------------------------------------------------

/**
 * Spawn a command with an argument array (no shell), streaming output.
 *
 * @param {string} cmd
 * @param {string[]} args
 * @param {{ cwd?: string, env?: Record<string, string>, capture?: boolean, echo?: boolean, check?: boolean }} [options]
 * @returns {{ status: number, stdout: string }}
 */
function run(cmd, args, options = {}) {
  const result = spawnSync(cmd, args, {
    cwd: options.cwd ?? WORKSPACE_ROOT,
    env: { ...process.env, ...(options.env ?? {}) },
    stdio: options.capture ? ['ignore', 'pipe', 'inherit'] : 'inherit',
    encoding: 'utf8',
    maxBuffer: 256 * 1024 * 1024,
  });
  const status = result.status ?? 1;
  if (options.check && status !== 0) {
    throw new Error(`${cmd} ${args.join(' ')} exited with ${status}`);
  }
  if (options.capture && options.echo !== false && result.stdout)
    process.stdout.write(result.stdout);
  return { status, stdout: result.stdout ?? '' };
}

/**
 * Read a JSON file, or null when missing or invalid.
 *
 * @param {string} filePath
 */
function readJson(filePath) {
  try {
    return existsSync(filePath) ? JSON.parse(readFileSync(filePath, 'utf8')) : null;
  } catch {
    return null;
  }
}

/**
 * Read one Nx target's `command` option from `project.json`.
 *
 * @param {string} absRoot
 * @param {string} target
 * @returns {string}
 */
function readTargetCommand(absRoot, target) {
  const projectJson = readJson(join(absRoot, 'project.json'));
  return projectJson?.targets?.[target]?.options?.command ?? '';
}

/**
 * Split an Nx `command` string into leading `KEY=value` env assignments and
 * whitespace-separated tokens (our commands never quote arguments).
 *
 * @param {string} command
 * @returns {{ env: Record<string, string>, tokens: string[] }}
 */
export function splitCommand(command) {
  const env = {};
  const tokens = [];
  for (const token of String(command ?? '')
    .split(' ')
    .filter(Boolean)) {
    const eq = token.indexOf('=');
    const isEnv =
      tokens.length === 0 &&
      eq > 0 &&
      !token.startsWith('-') &&
      token.slice(0, eq).toUpperCase() === token.slice(0, eq);
    if (isEnv) env[token.slice(0, eq)] = token.slice(eq + 1);
    else tokens.push(token);
  }
  return { env, tokens };
}

/**
 * Value following a flag in a token list (`--package x`), or the `--flag=x` form.
 *
 * @param {string[]} tokens
 * @param {string} flag
 * @returns {string | null}
 */
export function tokenValue(tokens, flag) {
  for (let i = 0; i < tokens.length; i += 1) {
    if (tokens[i] === flag) return tokens[i + 1] ?? null;
    if (tokens[i].startsWith(`${flag}=`)) return tokens[i].slice(flag.length + 1);
  }
  return null;
}

/**
 * Run a TypeScript library's Vitest suite with JUnit + istanbul HTML output.
 *
 * @param {{ root: string }} project
 * @param {'unit' | 'integration'} kind
 * @param {string} workDir absolute report directory
 */
function runVitest(project, kind, workDir) {
  const absRoot = join(WORKSPACE_ROOT, project.root);
  const junit = join(workDir, 'junit.xml');
  const covDir = join(workDir, 'coverage');
  const shared = [
    '--reporter=default',
    '--reporter=junit',
    `--outputFile.junit=${junit}`,
    '--coverage.enabled=true',
    '--coverage.reporter=html',
    '--coverage.reporter=json-summary',
    '--coverage.reporter=json',
    '--coverage.reportOnFailure=true',
    `--coverage.reportsDirectory=${covDir}`,
    // Reports must render even when a threshold is missed; CI gates thresholds.
    '--coverage.thresholds.lines=0',
    '--coverage.thresholds.branches=0',
    '--coverage.thresholds.functions=0',
    '--coverage.thresholds.statements=0',
  ];
  let env = {};
  let specs = [];
  if (kind === 'integration') {
    const parsed = splitCommand(readTargetCommand(absRoot, 'test-integration'));
    env = parsed.env;
    specs = parsed.tokens.filter((t) => t.endsWith('.spec.ts'));
  }
  const args = ['exec', 'vitest', 'run', ...specs, ...shared];
  if (kind === 'unit') args.push('--exclude=**/*.integration.spec.ts');
  const { status } = run('pnpm', args, { cwd: absRoot, env });
  const summary = readJson(join(covDir, 'coverage-summary.json'));
  return {
    status,
    tests: existsSync(junit) ? parseJunitXml(readFileSync(junit, 'utf8')) : [],
    coverage: parseVitestCoverage(
      summary,
      readJson(join(covDir, 'coverage-final.json')),
      project.root,
    ),
    nativeCoverage: existsSync(join(covDir, 'index.html')) ? 'coverage/index.html' : null,
    branchesTracked: true,
    functionsTracked: true,
  };
}

/**
 * Run a Python library's pytest suite (args taken from its Nx `test` target).
 *
 * @param {{ root: string }} project
 * @param {'unit' | 'integration'} kind
 * @param {string} workDir
 */
function runPytest(project, kind, workDir) {
  const absRoot = join(WORKSPACE_ROOT, project.root);
  const { tokens } = splitCommand(readTargetCommand(absRoot, 'test'));
  const pkg = tokenValue(tokens, '--package');
  const config = tokenValue(tokens, '-c') ?? `${project.root}/pyproject.toml`;
  const testsDir =
    tokens.find((t) => t.startsWith(project.root) && t.includes('/tests')) ??
    `${project.root}/tests`;
  const covSource = tokenValue(tokens, '--cov') ?? `${project.root}/src`;
  const junit = join(workDir, 'junit.xml');
  const covJson = join(workDir, 'coverage.json');
  const args = [
    'run',
    ...(pkg ? ['--package', pkg] : []),
    'pytest',
    '-c',
    config,
    testsDir,
    '-p',
    'no:cacheprovider',
    `--cov=${covSource}`,
    '--cov-branch',
    `--cov-report=html:${join(workDir, 'coverage')}`,
    `--cov-report=json:${covJson}`,
    `--junitxml=${junit}`,
  ];
  if (kind === 'integration') args.push('-m', 'integration');
  const { status } = run('uv', args, {
    env: { COVERAGE_FILE: join(workDir, '.coverage') },
  });
  return {
    status,
    tests: existsSync(junit) ? parseJunitXml(readFileSync(junit, 'utf8')) : [],
    coverage: parsePytestCoverage(readJson(covJson), project.root),
    nativeCoverage: existsSync(join(workDir, 'coverage/index.html')) ? 'coverage/index.html' : null,
    branchesTracked: true,
    functionsTracked: false,
  };
}

/**
 * Run a Go module's tests with `-json` events and an HTML coverage profile.
 *
 * @param {{ root: string }} project
 * @param {'unit' | 'integration'} _kind
 * @param {string} workDir
 */
function runGo(project, _kind, workDir) {
  const absRoot = join(WORKSPACE_ROOT, project.root);
  const profile = join(workDir, 'coverage.out');
  const { status, stdout } = run(
    'go',
    ['test', '-race', '-json', `-coverprofile=${profile}`, './...'],
    {
      cwd: absRoot,
      capture: true,
      echo: false,
    },
  );
  let nativeCoverage = null;
  if (existsSync(profile)) {
    mkdirSync(join(workDir, 'coverage'), { recursive: true });
    const html = run(
      'go',
      ['tool', 'cover', `-html=${profile}`, '-o', join(workDir, 'coverage/index.html')],
      {
        cwd: absRoot,
      },
    );
    if (html.status === 0) nativeCoverage = 'coverage/index.html';
  }
  const coverage = existsSync(profile)
    ? parseGoCoverProfile(readFileSync(profile, 'utf8'), project.root)
    : null;
  return {
    status,
    tests: parseGoTestJson(stdout),
    coverage,
    nativeCoverage,
    branchesTracked: false,
    functionsTracked: false,
  };
}

/**
 * Run a Rust crate's tests through `cargo llvm-cov` (LCOV summary + HTML).
 *
 * @param {{ root: string }} project
 * @param {'unit' | 'integration'} _kind
 * @param {string} workDir
 */
function runRust(project, _kind, workDir) {
  const absRoot = join(WORKSPACE_ROOT, project.root);
  const lcov = join(workDir, 'lcov.info');
  const { status, stdout } = run(
    'cargo',
    ['llvm-cov', '--lcov', '--output-path', lcov, '--', '--color', 'never'],
    {
      cwd: absRoot,
      capture: true,
    },
  );
  let nativeCoverage = null;
  const htmlOut = join(workDir, 'llvm-cov');
  if (
    status === 0 &&
    run('cargo', ['llvm-cov', 'report', '--html', '--output-dir', htmlOut], {
      cwd: absRoot,
    }).status === 0
  ) {
    cpSync(join(htmlOut, 'html'), join(workDir, 'coverage'), {
      recursive: true,
    });
    rmSync(htmlOut, { recursive: true, force: true });
    nativeCoverage = 'coverage/index.html';
  }
  const absPrefix = `${absRoot}/`;
  const lcovText = existsSync(lcov) ? readFileSync(lcov, 'utf8').split(absPrefix).join('') : '';
  return {
    status,
    tests: parseCargoTestOutput(stdout),
    coverage: lcovText ? parseLcovCoverage(lcovText, '') : null,
    nativeCoverage,
    branchesTracked: false,
    functionsTracked: true,
  };
}

const RUNNERS = { ts: runVitest, py: runPytest, go: runGo, rust: runRust };

/**
 * True when coverage was collected but no source line ran at all.
 *
 * @param {{ summary?: { lines?: number }, files?: Array<{ lines?: number }> } | null} coverage
 * @returns {boolean}
 */
export function isUntouchedCoverage(coverage) {
  if (!coverage?.summary) return false;
  return coverage.summary.lines === 0 && (coverage.files ?? []).every((f) => !f.lines);
}

/**
 * Run one project's unit or integration suite and write its report.
 *
 * @param {ReturnType<typeof discoverReportProjects>[number]} project
 * @param {'unit' | 'integration'} kind
 * @param {string} outDir
 * @returns {Record<string, any>} the written `report.json`
 */
export function runReport(project, kind, outDir) {
  const workDir = join(outDir, project.name, kind);
  rmSync(workDir, { recursive: true, force: true });
  mkdirSync(workDir, { recursive: true });
  const runner = RUNNERS[project.lang];
  if (!runner) throw new Error(`No report runner for lang:${project.lang}`);
  console.log(`\n▶ ${project.name} (${project.lang}) ${kind} report`);
  const result = runner(project, kind, workDir);
  if (isUntouchedCoverage(result.coverage)) {
    // The suite never loaded the library's sources (e.g. an integration spec that
    // talks to the emulator stack directly), so 0% would misreport the library.
    result.coverage = null;
  }
  const meta = {
    project: project.name,
    packageName: project.packageName ?? project.name,
    domain: project.domain,
    lang: project.lang,
    kind,
    runner: REPORT_RUNNERS[project.lang],
    threshold: project.threshold,
    generatedAt: new Date().toISOString(),
    commitSha: process.env['GITHUB_SHA'] ?? undefined,
    exitCode: result.status,
    tests: summarizeTests(result.tests),
    coverage: result.coverage?.summary ?? null,
    branchesTracked: result.branchesTracked,
    functionsTracked: result.functionsTracked,
    nativeCoverageHref: result.nativeCoverage,
  };
  writeFileSync(
    join(workDir, 'index.html'),
    renderReportHtml({
      ...meta,
      tests: result.tests,
      coverage: result.coverage,
      nativeCoverageHref: result.nativeCoverage,
    }),
  );
  writeFileSync(join(workDir, 'report.json'), `${JSON.stringify(meta, null, 2)}\n`);
  for (const scratch of ['junit.xml', 'coverage.json', 'coverage.out', 'lcov.info', '.coverage']) {
    rmSync(join(workDir, scratch), { force: true });
  }
  console.log(
    `  ${meta.tests.passed}/${meta.tests.total} passed, lines ${fmtPct(meta.coverage?.lines)} → ${relative(WORKSPACE_ROOT, join(workDir, 'index.html'))}`,
  );
  return meta;
}

/**
 * Read a written report's metadata (used by `storybook-pages.mjs assemble`).
 *
 * @param {string} reportsDir
 * @param {string} project
 * @param {'unit' | 'integration'} kind
 */
export function readReportMeta(reportsDir, project, kind) {
  return readJson(join(reportsDir, project, kind, 'report.json'));
}

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------

/**
 * @param {string[]} args
 * @param {string} flag
 */
function flagValue(args, flag) {
  const idx = args.indexOf(flag);
  return idx !== -1 && args[idx + 1] ? args[idx + 1] : null;
}

/**
 * Projects affected between two commits, or null for "all".
 *
 * @param {string[]} args
 * @returns {Set<string> | null}
 */
function affectedSet(args) {
  if (args.includes('--full') || !args.includes('--affected')) return null;
  const base = flagValue(args, '--base');
  if (!base) return null;
  const head = flagValue(args, '--head') ?? 'HEAD';
  const { status, stdout } = run(
    'pnpm',
    ['exec', 'nx', 'show', 'projects', '--affected', `--base=${base}`, `--head=${head}`, '--json'],
    { capture: true },
  );
  if (status !== 0) return null;
  try {
    return new Set(JSON.parse(stdout.slice(stdout.indexOf('['))));
  } catch {
    return null;
  }
}

/**
 * Build the CI plan: languages with affected unit reports and integration suites.
 *
 * @param {ReturnType<typeof discoverReportProjects>} projects
 * @param {Set<string> | null} affected
 */
export function buildReportPlan(projects, affected) {
  const picked = affected ? projects.filter((p) => affected.has(p.name)) : projects;
  const byLang = {};
  for (const p of picked) (byLang[p.lang] ??= []).push(p.name);
  return {
    unit: Object.entries(byLang).map(([lang, names]) => ({
      lang,
      projects: names.join(','),
    })),
    integration: picked.filter((p) => p.hasIntegration).map((p) => p.name),
  };
}

function main() {
  const [command, ...args] = process.argv.slice(2);
  const outDir = resolve(WORKSPACE_ROOT, flagValue(args, '--out') ?? DEFAULT_OUT_DIR);
  if (command === 'discover') {
    const projects = discoverReportProjects();
    console.log(
      JSON.stringify({
        projects,
        plan: buildReportPlan(projects, affectedSet(args)),
      }),
    );
    return;
  }
  if (command === 'run') {
    const name = args[0];
    const kind = flagValue(args, '--kind') ?? 'unit';
    const project = discoverReportProjects().find((p) => p.name === name);
    if (!project) throw new Error(`"${name}" is not a reportable project`);
    runReport(project, kind === 'integration' ? 'integration' : 'unit', outDir);
    return;
  }
  if (command === 'run-lang') {
    const lang = args[0];
    const only = flagValue(args, '--projects');
    const wanted = only ? new Set(only.split(',').filter(Boolean)) : null;
    const projects = discoverReportProjects().filter(
      (p) => p.lang === lang && (!wanted || wanted.has(p.name)),
    );
    for (const project of projects) runReport(project, 'unit', outDir);
    return;
  }
  console.error('Usage: test-reports.mjs <discover|run|run-lang> ...');
  process.exit(1);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
