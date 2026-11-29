import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import {
  collectProjectCoverage,
  formatUncoveredRanges,
  parseGoCoverProfile,
  parseLcovCoverage,
  parsePytestCoverage,
  parseVitestCoverage,
} from './coverage-parsers.mjs';

describe('coverage-parsers', () => {
  it('formats consecutive and disjoint uncovered line numbers into compact ranges', () => {
    assert.equal(formatUncoveredRanges([]), '');
    assert.equal(formatUncoveredRanges([12, 4, 5, 6, 15, 14, 4, -1, 0]), '4-6, 12, 14-15');
    assert.equal(formatUncoveredRanges([7]), '7');
  });

  it('parses Vitest coverage-summary.json + coverage-final.json with uncovered lines', () => {
    const summary = {
      total: {
        statements: { pct: 91.43 },
        branches: { pct: 84.2 },
        functions: { pct: 95 },
        lines: { pct: 91.8 },
      },
      '/repo/libs/ui/react-mui/src/lib/button.tsx': {
        statements: { pct: 90 },
        branches: { pct: 80 },
        functions: { pct: 100 },
        lines: { pct: 90 },
      },
    };
    const final = {
      '/repo/libs/ui/react-mui/src/lib/button.tsx': {
        statementMap: {
          '0': { start: { line: 10 } },
          '1': { start: { line: 42 } },
          '2': { start: { line: 43 } },
        },
        s: { '0': 5, '1': 0, '2': 0 },
      },
    };

    const parsed = parseVitestCoverage(summary, final, 'libs/ui/react-mui');
    assert.deepEqual(parsed.summary, {
      statements: 91.43,
      branches: 84.2,
      functions: 95,
      lines: 91.8,
    });
    assert.equal(parsed.files.length, 1);
    assert.equal(parsed.files[0].file, 'src/lib/button.tsx');
    assert.equal(parsed.files[0].uncoveredLines, '42-43');
  });

  it('parses Flutter/Rust LCOV lcov.info records with uncovered DA lines', () => {
    const lcov = [
      'SF:lib/src/atoms/button.dart',
      'DA:1,3',
      'DA:2,0',
      'DA:3,0',
      'DA:4,1',
      'LF:4',
      'LH:2',
      'FNF:2',
      'FNH:1',
      'BRF:2',
      'BRH:2',
      'end_of_record',
    ].join('\n');

    const parsed = parseLcovCoverage(lcov);
    assert.deepEqual(parsed.summary, {
      statements: 50,
      branches: 100,
      functions: 50,
      lines: 50,
    });
    assert.equal(parsed.files[0].file, 'lib/src/atoms/button.dart');
    assert.equal(parsed.files[0].uncoveredLines, '2-3');
  });

  it('parses Pytest coverage.json with missing_lines', () => {
    const py = {
      totals: {
        num_statements: 100,
        covered_lines: 95,
        percent_covered: 95.0,
        num_branches: 20,
        covered_branches: 18,
      },
      files: {
        'src/py_utils_common/settings.py': {
          summary: {
            num_statements: 20,
            covered_lines: 18,
            percent_covered: 90,
            num_branches: 4,
            covered_branches: 3,
          },
          missing_lines: [14, 15],
        },
      },
    };

    const parsed = parsePytestCoverage(py);
    assert.deepEqual(parsed.summary, {
      statements: 95,
      branches: 90,
      functions: 95,
      lines: 95,
    });
    assert.equal(parsed.files[0].uncoveredLines, '14-15');
  });

  it('parses Go coverage.out profiles', () => {
    const goProfile = [
      'mode: atomic',
      'github.com/sukrutsathaye/mono-magic/libs/utils/go-core/retry.go:10.1,12.2 3 1',
      'github.com/sukrutsathaye/mono-magic/libs/utils/go-core/retry.go:15.1,16.2 1 0',
    ].join('\n');

    const parsed = parseGoCoverProfile(goProfile, 'libs/utils/go-core');
    assert.deepEqual(parsed.summary, {
      statements: 75,
      branches: 75,
      functions: 75,
      lines: 75,
    });
    assert.equal(parsed.files[0].file, 'retry.go');
    assert.equal(parsed.files[0].uncoveredLines, '15-16');
  });

  it('collects coverage from disk for vitest, lcov, pytest, and go projects', () => {
    const dir = mkdtempSync(join(tmpdir(), 'mm-cov-'));
    try {
      mkdirSync(join(dir, 'test-output/vitest/coverage'), { recursive: true });
      writeFileSync(
        join(dir, 'test-output/vitest/coverage/coverage-summary.json'),
        JSON.stringify({
          total: {
            statements: { pct: 88 },
            branches: { pct: 82 },
            functions: { pct: 90 },
            lines: { pct: 88 },
          },
        })
      );
      const vitest = collectProjectCoverage(dir, 'vitest');
      assert.equal(vitest?.summary.lines, 88);
      assert.equal(collectProjectCoverage(dir, 'go'), null);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
