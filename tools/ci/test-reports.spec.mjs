import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  buildReportPlan,
  decodeXmlEntities,
  escapeHtml,
  isUntouchedCoverage,
  langFromTags,
  parseCargoTestOutput,
  parseGoTestJson,
  parseJunitXml,
  renderReportHtml,
  selectReportProjects,
  splitCommand,
  summarizeTests,
  tokenValue,
} from './test-reports.mjs';

describe('selectReportProjects', () => {
  const node = (root, tags, targets) => ({ data: { root, tags, targets } });

  it('keeps tested non-UI libraries in reported languages', () => {
    const projects = selectReportProjects({
      'utils-ts-core': node('libs/utils/ts-core', ['lang:ts'], { test: {} }),
      'py-data-access-supabase': node('libs/data-access/py-supabase', ['lang:py'], {
        test: {},
        'test-integration': {},
      }),
      'react-mui': node('libs/ui/react-mui', ['lang:ts'], {
        test: {},
        'build-storybook': {},
      }),
      'fl-mat': node('libs/ui/fl-mat', ['lang:dart'], {
        test: {},
        'build-widgetbook': {},
      }),
      'proto-contracts': node('libs/data-access/proto-contracts', ['lang:proto'], { test: {} }),
      'api-gateway': node('apps/api-gateway', ['lang:ts'], { test: {} }),
      'no-tests': node('libs/utils/ts-x', ['lang:ts'], { lint: {} }),
    });
    assert.deepEqual(
      projects.map((p) => [p.name, p.lang, p.domain, p.threshold, p.hasIntegration]),
      [
        ['py-data-access-supabase', 'py', 'data-access', 80, true],
        ['utils-ts-core', 'ts', 'utils', 90, false],
      ],
    );
  });

  it('defaults the language to ts', () => {
    assert.equal(langFromTags([]), 'ts');
    assert.equal(langFromTags(['scope:utils', 'lang:go']), 'go');
  });
});

describe('buildReportPlan', () => {
  const projects = [
    { name: 'a', lang: 'ts', hasIntegration: true },
    { name: 'b', lang: 'ts', hasIntegration: false },
    { name: 'c', lang: 'py', hasIntegration: false },
  ];

  it('groups every project by language when nothing is filtered', () => {
    assert.deepEqual(buildReportPlan(projects, null), {
      unit: [
        { lang: 'ts', projects: 'a,b' },
        { lang: 'py', projects: 'c' },
      ],
      integration: ['a'],
    });
  });

  it('keeps only affected projects', () => {
    assert.deepEqual(buildReportPlan(projects, new Set(['c'])), {
      unit: [{ lang: 'py', projects: 'c' }],
      integration: [],
    });
  });
});

describe('parseJunitXml', () => {
  it('reads passed, failed, skipped and self-closing cases', () => {
    const xml = `<?xml version="1.0"?>
<testsuites><testsuite name="s">
<testcase classname="src/a.spec.ts" name="adds &amp; returns" time="0.012"></testcase>
<testcase classname="src/a.spec.ts" name="fails" time="0.5"><failure message="expected 1 &lt; 2" type="AssertionError">trace</failure></testcase>
<testcase classname="tests.test_b" name="skips" time="0"><skipped message="needs emulator"/></testcase>
<testcase classname="tests.test_b" name="short"/>
</testsuite></testsuites>`;
    const cases = parseJunitXml(xml);
    assert.equal(cases.length, 4);
    assert.deepEqual(cases[0], {
      suite: 'src/a.spec.ts',
      name: 'adds & returns',
      status: 'passed',
      durationMs: 12,
    });
    assert.equal(cases[1].status, 'failed');
    assert.equal(cases[1].message, 'expected 1 < 2');
    assert.equal(cases[2].status, 'skipped');
    assert.equal(cases[3].name, 'short');
    assert.deepEqual(summarizeTests(cases), {
      total: 4,
      passed: 2,
      failed: 1,
      skipped: 1,
    });
  });

  it('returns no cases for non-string input', () => {
    assert.deepEqual(parseJunitXml(undefined), []);
  });

  it('decodes numeric entities and leaves unknown ones', () => {
    assert.equal(decodeXmlEntities('&#65;&#x42;&nope;&'), 'AB&nope;&');
  });
});

describe('parseGoTestJson', () => {
  it('keeps test-level pass/fail/skip events only', () => {
    const lines = [
      '{"Action":"run","Package":"m/p","Test":"TestA"}',
      '{"Action":"pass","Package":"m/p","Test":"TestA","Elapsed":0.25}',
      '{"Action":"fail","Package":"m/p","Test":"TestB","Elapsed":0}',
      '{"Action":"skip","Package":"m/p","Test":"TestC"}',
      '{"Action":"pass","Package":"m/p","Elapsed":1}',
      'not json',
    ].join('\n');
    assert.deepEqual(
      parseGoTestJson(lines).map((c) => [c.name, c.status, c.durationMs]),
      [
        ['TestA', 'passed', 250],
        ['TestB', 'failed', 0],
        ['TestC', 'skipped', null],
      ],
    );
  });
});

describe('parseCargoTestOutput', () => {
  it('splits module paths and groups doc tests', () => {
    const out = [
      'running 3 tests',
      'test angle::tests::right_angle ... ok',
      'test filter::tests::ema ... FAILED',
      'test slow ... ignored, needs hardware',
      'test src/lib.rs - angle (line 12) ... ok',
      'test result: ok. 3 passed',
    ].join('\n');
    assert.deepEqual(
      parseCargoTestOutput(out).map((c) => [c.suite, c.name, c.status]),
      [
        ['angle::tests', 'right_angle', 'passed'],
        ['filter::tests', 'ema', 'failed'],
        ['', 'slow', 'skipped'],
        ['doctest', 'src/lib.rs - angle (line 12)', 'passed'],
      ],
    );
  });
});

describe('command helpers', () => {
  it('splits leading env assignments from tokens', () => {
    assert.deepEqual(
      splitCommand(
        'SUPABASE_INTEGRATION=true pnpm exec vitest run src/a.integration.spec.ts --coverage.enabled=false',
      ),
      {
        env: { SUPABASE_INTEGRATION: 'true' },
        tokens: [
          'pnpm',
          'exec',
          'vitest',
          'run',
          'src/a.integration.spec.ts',
          '--coverage.enabled=false',
        ],
      },
    );
  });

  it('reads flag values in both forms', () => {
    const tokens = ['uv', 'run', '--package', 'py-x', 'pytest', '--cov=libs/x/src'];
    assert.equal(tokenValue(tokens, '--package'), 'py-x');
    assert.equal(tokenValue(tokens, '--cov'), 'libs/x/src');
    assert.equal(tokenValue(tokens, '-m'), null);
  });
});

describe('renderReportHtml', () => {
  const base = {
    project: 'utils-ts-core',
    packageName: '@mono-magic/utils-ts-core',
    kind: 'unit',
    runner: 'Vitest V8',
    threshold: 90,
    generatedAt: '2026-12-18T00:00:00.000Z',
    exitCode: 0,
    branchesTracked: true,
    functionsTracked: true,
    nativeCoverageHref: 'coverage/index.html',
    coverage: {
      summary: { lines: 97.3, branches: 80, functions: 100, statements: 97 },
      files: [
        {
          file: 'src/<x>.ts',
          lines: 97.3,
          branches: 80,
          functions: 100,
          uncoveredLines: '4-5',
        },
      ],
    },
    tests: [
      {
        suite: 'retry',
        name: 'retries <3> times',
        status: 'passed',
        durationMs: 3,
      },
    ],
  };

  it('escapes every interpolated value', () => {
    const html = renderReportHtml(base);
    assert.ok(html.includes('src/&lt;x&gt;.ts'));
    assert.ok(html.includes('retries &lt;3&gt; times'));
    assert.ok(!html.includes('<x>'));
    assert.ok(html.includes('passing'));
    assert.ok(html.includes('Line-by-line coverage'));
  });

  it('marks failures and untracked metrics', () => {
    const html = renderReportHtml({
      ...base,
      kind: 'integration',
      exitCode: 1,
      branchesTracked: false,
      nativeCoverageHref: null,
      coverage: null,
      tests: [
        {
          suite: '',
          name: 'boom',
          status: 'failed',
          durationMs: null,
          message: 'bad',
        },
      ],
    });
    assert.ok(html.includes('Integration test report'));
    assert.ok(html.includes('failing'));
    assert.ok(html.includes('Coverage is not measured here'));
    assert.ok(!html.includes('Line-by-line coverage'));
    assert.ok(html.includes('<details open>'));
  });

  it('escapeHtml covers quotes and ampersands', () => {
    assert.equal(escapeHtml(`a&b"c'd`), 'a&amp;b&quot;c&#39;d');
  });
});

describe('isUntouchedCoverage', () => {
  it('flags runs where no source line executed', () => {
    assert.equal(isUntouchedCoverage({ summary: { lines: 0 }, files: [{ lines: 0 }] }), true);
    assert.equal(isUntouchedCoverage({ summary: { lines: 0 }, files: [{ lines: 12 }] }), false);
    assert.equal(isUntouchedCoverage({ summary: { lines: 40 }, files: [] }), false);
    assert.equal(isUntouchedCoverage(null), false);
  });
});
