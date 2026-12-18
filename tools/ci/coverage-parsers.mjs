/**
 * Zero-dependency polyglot coverage parsers shared by
 * `tools/ci/sync-readmes-and-coverage.mjs` and `tools/ci/storybook-pages.mjs`
 * (and consumed by `apps/showcase-portal` via `portal-manifest.json`).
 *
 * Normalizes Vitest (`coverage-summary.json` + `coverage-final.json`),
 * Flutter/Rust LCOV (`lcov.info`), Python (`pytest --cov --cov-report=json`),
 * and Go (`go test -coverprofile=coverage.out`) into a uniform per-project and
 * per-file schema matching terminal ASCII coverage tables:
 *   `{ summary: { statements, branches, functions, lines }, files: [...] }`
 */

import { existsSync, readFileSync } from 'node:fs';
import { join, posix } from 'node:path';

/**
 * Round a percentage number to 2 decimal places (clamped to `[0, 100]`).
 *
 * @param {number} value
 * @returns {number}
 */
export function roundPct(value) {
  if (!Number.isFinite(value)) return 0;
  const clamped = Math.max(0, Math.min(100, value));
  return Math.round(clamped * 100) / 100;
}

/**
 * Compute `(covered / total) * 100`, returning `100` when `total === 0`.
 *
 * @param {number} covered
 * @param {number} total
 * @returns {number}
 */
export function pct(covered, total) {
  if (!total || total <= 0) return 100;
  return roundPct((covered / total) * 100);
}

/**
 * Collapse a sorted or unsorted list of uncovered line numbers into compact
 * Istanbul-style ranges (e.g. `[4, 5, 6, 12, 14, 15]` -> `"4-6, 12, 14-15"`).
 *
 * @param {Iterable<number>} lineNumbers
 * @returns {string}
 */
export function formatUncoveredRanges(lineNumbers) {
  const unique = [...new Set([...lineNumbers].filter((n) => Number.isInteger(n) && n > 0))].sort(
    (a, b) => a - b
  );
  if (unique.length === 0) return '';

  const ranges = [];
  let start = unique[0];
  let prev = unique[0];

  for (let i = 1; i < unique.length; i += 1) {
    const cur = unique[i];
    if (cur === prev + 1) {
      prev = cur;
    } else {
      ranges.push(start === prev ? `${start}` : `${start}-${prev}`);
      start = cur;
      prev = cur;
    }
  }
  ranges.push(start === prev ? `${start}` : `${start}-${prev}`);
  return ranges.join(', ');
}

/**
 * Normalize a file path relative to a project directory using POSIX separators.
 *
 * @param {string} rawPath
 * @param {string} [projectRoot]
 * @returns {string}
 */
export function normalizeRelativeFile(rawPath, projectRoot = '') {
  const normalized = rawPath.replace(/\\/g, '/');
  const rootNorm = projectRoot.replace(/\\/g, '/').replace(/(?<!\/)\/+$/, '');
  if (rootNorm) {
    const idx = normalized.indexOf(`${rootNorm}/`);
    if (idx !== -1) {
      return normalized.slice(idx + rootNorm.length + 1);
    }
  }
  return normalized.replace(/^\.\//, '');
}

/**
 * Extract uncovered line numbers per file from an Istanbul `coverage-final.json` map.
 *
 * @param {Record<string, any> | null | undefined} finalJson
 * @returns {Map<string, string>}
 */
function extractIstanbulUncoveredMap(finalJson) {
  const map = new Map();
  if (!finalJson || typeof finalJson !== 'object') return map;

  for (const [filePath, entry] of Object.entries(finalJson)) {
    const uncovered = [];
    const stmtMap = entry?.statementMap ?? {};
    const sCounts = entry?.s ?? {};
    for (const [id, count] of Object.entries(sCounts)) {
      if (count === 0) {
        const startLine = stmtMap[id]?.start?.line;
        if (typeof startLine === 'number') uncovered.push(startLine);
      }
    }
    map.set(filePath, formatUncoveredRanges(uncovered));
  }
  return map;
}

/**
 * Parse Vitest / Istanbul `coverage-summary.json` (plus optional `coverage-final.json`).
 *
 * @param {Record<string, any>} summaryJson
 * @param {Record<string, any> | null} [finalJson]
 * @param {string} [projectRoot]
 */
export function parseVitestCoverage(summaryJson, finalJson = null, projectRoot = '') {
  if (!summaryJson || typeof summaryJson !== 'object' || !summaryJson.total) {
    return null;
  }
  const total = summaryJson.total;
  const uncoveredMap = extractIstanbulUncoveredMap(finalJson);

  const files = [];
  for (const [filePath, metrics] of Object.entries(summaryJson)) {
    if (filePath === 'total' || !metrics || typeof metrics !== 'object') continue;
    files.push({
      file: normalizeRelativeFile(filePath, projectRoot),
      statements: roundPct(metrics.statements?.pct ?? 0),
      branches: roundPct(metrics.branches?.pct ?? 0),
      functions: roundPct(metrics.functions?.pct ?? 0),
      lines: roundPct(metrics.lines?.pct ?? 0),
      uncoveredLines: uncoveredMap.get(filePath) ?? '',
    });
  }
  files.sort((a, b) => a.file.localeCompare(b.file));

  return {
    summary: {
      statements: roundPct(total.statements?.pct ?? 0),
      branches: roundPct(total.branches?.pct ?? 0),
      functions: roundPct(total.functions?.pct ?? 0),
      lines: roundPct(total.lines?.pct ?? 0),
    },
    files,
  };
}

/**
 * Parse LCOV (`lcov.info`) output produced by Flutter (`flutter test --coverage`)
 * or Rust (`cargo llvm-cov --lcov` / `tarpaulin`).
 *
 * @param {string} lcovText
 * @param {string} [projectRoot]
 */
export function parseLcovCoverage(lcovText, projectRoot = '') {
  if (!lcovText || typeof lcovText !== 'string') return null;

  const files = [];
  let totalLF = 0;
  let totalLH = 0;
  let totalBRF = 0;
  let totalBRH = 0;
  let totalFNF = 0;
  let totalFNH = 0;

  let current = null;
  const flush = () => {
    if (!current) return;
    const linePct = pct(current.lh, current.lf);
    const branchPct = current.brf > 0 ? pct(current.brh, current.brf) : linePct;
    const funcPct = current.fnf > 0 ? pct(current.fnh, current.fnf) : linePct;

    totalLF += current.lf;
    totalLH += current.lh;
    totalBRF += current.brf;
    totalBRH += current.brh;
    totalFNF += current.fnf;
    totalFNH += current.fnh;

    files.push({
      file: normalizeRelativeFile(current.sf, projectRoot),
      statements: linePct,
      branches: branchPct,
      functions: funcPct,
      lines: linePct,
      uncoveredLines: formatUncoveredRanges(current.uncovered),
    });
    current = null;
  };

  for (const rawLine of lcovText.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (line.startsWith('SF:')) {
      flush();
      current = {
        sf: line.slice(3).trim(),
        lf: 0,
        lh: 0,
        brf: 0,
        brh: 0,
        fnf: 0,
        fnh: 0,
        uncovered: [],
      };
    } else if (!current) {
      continue;
    } else if (line === 'end_of_record') {
      flush();
    } else if (line.startsWith('DA:')) {
      const [lineNumStr, hitsStr] = line.slice(3).split(',');
      const lineNum = Number.parseInt(lineNumStr, 10);
      const hits = Number.parseInt(hitsStr, 10);
      if (Number.isInteger(lineNum) && hits === 0) {
        current.uncovered.push(lineNum);
      }
    } else if (line.startsWith('LF:')) {
      current.lf = Number.parseInt(line.slice(3), 10) || 0;
    } else if (line.startsWith('LH:')) {
      current.lh = Number.parseInt(line.slice(3), 10) || 0;
    } else if (line.startsWith('BRF:')) {
      current.brf = Number.parseInt(line.slice(4), 10) || 0;
    } else if (line.startsWith('BRH:')) {
      current.brh = Number.parseInt(line.slice(4), 10) || 0;
    } else if (line.startsWith('FNF:')) {
      current.fnf = Number.parseInt(line.slice(4), 10) || 0;
    } else if (line.startsWith('FNH:')) {
      current.fnh = Number.parseInt(line.slice(4), 10) || 0;
    }
  }
  flush();

  if (files.length === 0) return null;
  files.sort((a, b) => a.file.localeCompare(b.file));

  const linesPct = pct(totalLH, totalLF);
  return {
    summary: {
      statements: linesPct,
      branches: totalBRF > 0 ? pct(totalBRH, totalBRF) : linesPct,
      functions: totalFNF > 0 ? pct(totalFNH, totalFNF) : linesPct,
      lines: linesPct,
    },
    files,
  };
}

/**
 * Parse Python `coverage.py` JSON output (`pytest --cov --cov-report=json`).
 *
 * @param {Record<string, any>} coverageJson
 * @param {string} [projectRoot]
 */
export function parsePytestCoverage(coverageJson, projectRoot = '') {
  if (!coverageJson || typeof coverageJson !== 'object' || !coverageJson.totals) {
    return null;
  }

  const files = [];
  for (const [filePath, entry] of Object.entries(coverageJson.files ?? {})) {
    const s = entry?.summary ?? {};
    const stmtPct = roundPct(s.percent_covered ?? pct(s.covered_lines ?? 0, s.num_statements ?? 0));
    const branchPct =
      (s.num_branches ?? 0) > 0
        ? pct(s.covered_branches ?? 0, s.num_branches ?? 0)
        : stmtPct;
    files.push({
      file: normalizeRelativeFile(filePath, projectRoot),
      statements: stmtPct,
      branches: branchPct,
      functions: stmtPct,
      lines: stmtPct,
      uncoveredLines: formatUncoveredRanges(entry?.missing_lines ?? []),
    });
  }
  files.sort((a, b) => a.file.localeCompare(b.file));

  const t = coverageJson.totals;
  const totalPct = roundPct(t.percent_covered ?? pct(t.covered_lines ?? 0, t.num_statements ?? 0));
  const totalBranches =
    (t.num_branches ?? 0) > 0 ? pct(t.covered_branches ?? 0, t.num_branches ?? 0) : totalPct;

  return {
    summary: {
      statements: totalPct,
      branches: totalBranches,
      functions: totalPct,
      lines: totalPct,
    },
    files,
  };
}

/**
 * Parse Go coverage profile (`go test -coverprofile=coverage.out`).
 *
 * Profile line format:
 *   `<pkg>/<file>.go:<startLine>.<startCol>,<endLine>.<endCol> <numStmt> <count>`
 *
 * @param {string} profileText
 * @param {string} [projectRoot]
 */
export function parseGoCoverProfile(profileText, projectRoot = '') {
  if (!profileText || typeof profileText !== 'string') return null;

  const byFile = new Map();
  const LINE_RE = /^(.+):(\d+)\.\d+,(\d+)\.\d+\s+(\d+)\s+(\d+)$/;

  for (const rawLine of profileText.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('mode:')) continue;
    const match = line.match(LINE_RE);
    if (!match) continue;

    const [, rawFile, startStr, endStr, stmtsStr, countStr] = match;
    const startLine = Number.parseInt(startStr, 10);
    const endLine = Number.parseInt(endStr, 10);
    const numStmt = Number.parseInt(stmtsStr, 10);
    const count = Number.parseInt(countStr, 10);

    const fileKey = normalizeRelativeFile(rawFile, projectRoot);
    let rec = byFile.get(fileKey);
    if (!rec) {
      rec = { totalStmt: 0, coveredStmt: 0, uncovered: [] };
      byFile.set(fileKey, rec);
    }
    rec.totalStmt += numStmt;
    if (count > 0) {
      rec.coveredStmt += numStmt;
    } else {
      for (let ln = startLine; ln <= endLine; ln += 1) {
        rec.uncovered.push(ln);
      }
    }
  }

  if (byFile.size === 0) return null;

  let grandTotal = 0;
  let grandCovered = 0;
  const files = [];

  for (const [file, rec] of byFile.entries()) {
    grandTotal += rec.totalStmt;
    grandCovered += rec.coveredStmt;
    const p = pct(rec.coveredStmt, rec.totalStmt);
    files.push({
      file,
      statements: p,
      branches: p,
      functions: p,
      lines: p,
      uncoveredLines: formatUncoveredRanges(rec.uncovered),
    });
  }
  files.sort((a, b) => a.file.localeCompare(b.file));

  const overall = pct(grandCovered, grandTotal);
  return {
    summary: {
      statements: overall,
      branches: overall,
      functions: overall,
      lines: overall,
    },
    files,
  };
}

/**
 * Read and parse the coverage artifact on disk for a workspace project directory.
 *
 * @param {string} absProjectDir
 * @param {'vitest' | 'storybook' | 'lcov' | 'pytest' | 'go' | 'rust'} kind
 * @param {string} [relProjectRoot]
 */
export function collectProjectCoverage(absProjectDir, kind, relProjectRoot = '') {
  if (kind === 'vitest') {
    const summaryPath = join(absProjectDir, 'test-output/vitest/coverage/coverage-summary.json');
    if (!existsSync(summaryPath)) return null;
    const summaryJson = JSON.parse(readFileSync(summaryPath, 'utf8'));
    const finalPath = join(absProjectDir, 'test-output/vitest/coverage/coverage-final.json');
    const finalJson = existsSync(finalPath) ? JSON.parse(readFileSync(finalPath, 'utf8')) : null;
    return parseVitestCoverage(summaryJson, finalJson, relProjectRoot || posix.basename(absProjectDir));
  }

  if (kind === 'storybook') {
    const summaryPath = join(absProjectDir, 'test-output/storybook/coverage/coverage-summary.json');
    if (!existsSync(summaryPath)) return null;
    const summaryJson = JSON.parse(readFileSync(summaryPath, 'utf8'));
    const finalPath = join(absProjectDir, 'test-output/storybook/coverage/coverage-final.json');
    const finalJson = existsSync(finalPath) ? JSON.parse(readFileSync(finalPath, 'utf8')) : null;
    return parseVitestCoverage(summaryJson, finalJson, relProjectRoot || posix.basename(absProjectDir));
  }

  if (kind === 'lcov' || kind === 'rust') {
    const candidates = [
      join(absProjectDir, 'coverage/lcov.info'),
      join(absProjectDir, 'lcov.info'),
    ];
    const found = candidates.find((p) => existsSync(p));
    if (!found) return null;
    return parseLcovCoverage(readFileSync(found, 'utf8'), relProjectRoot);
  }

  if (kind === 'pytest') {
    const candidates = [
      join(absProjectDir, 'coverage.json'),
      join(absProjectDir, 'test-output/pytest/coverage.json'),
    ];
    const found = candidates.find((p) => existsSync(p));
    if (!found) return null;
    return parsePytestCoverage(JSON.parse(readFileSync(found, 'utf8')), relProjectRoot);
  }

  if (kind === 'go') {
    const profilePath = join(absProjectDir, 'coverage.out');
    if (!existsSync(profilePath)) return null;
    return parseGoCoverProfile(readFileSync(profilePath, 'utf8'), relProjectRoot);
  }

  return null;
}
