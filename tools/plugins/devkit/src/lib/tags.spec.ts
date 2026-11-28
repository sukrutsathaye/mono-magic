import { describe, expect, it } from 'vitest';
import {
  buildCanonicalTags,
  normalizeProjectSlug,
  resolveLibraryDirectory,
} from './tags';

describe('normalizeProjectSlug', () => {
  it('converts camelCase and spaces to lowercase kebab-case', () => {
    expect(normalizeProjectSlug('PoseMathCore')).toBe('pose-math-core');
    expect(normalizeProjectSlug('  reflective api  ')).toBe('reflective-api');
  });

  it('strips duplicate language prefix when lang is provided', () => {
    expect(normalizeProjectSlug('py-telemetry', 'py')).toBe('telemetry');
    expect(normalizeProjectSlug('rs-pose-math', 'rust')).toBe('pose-math');
    expect(normalizeProjectSlug('go-core', 'go')).toBe('core');
    expect(normalizeProjectSlug('telemetry', 'py')).toBe('telemetry');
  });

  it('throws on empty or non-alphanumeric input', () => {
    expect(() => normalizeProjectSlug('   ')).toThrow(
      'Project name must contain at least one alphanumeric character.'
    );
    expect(() => normalizeProjectSlug('---')).toThrow(
      'Project name must contain at least one alphanumeric character.'
    );
  });
});

describe('resolveLibraryDirectory', () => {
  it('resolves non-UI libraries using libs/<domain>/<lang-prefix>-<slug>', () => {
    expect(resolveLibraryDirectory('utils', 'py', 'nlp')).toBe(
      'libs/utils/py-nlp'
    );
    expect(resolveLibraryDirectory('utils', 'rust', 'rs-pose-math')).toBe(
      'libs/utils/rs-pose-math'
    );
    expect(resolveLibraryDirectory('data-access', 'go', 'redis')).toBe(
      'libs/data-access/go-redis'
    );
    expect(resolveLibraryDirectory('features', 'ts', 'checkout')).toBe(
      'libs/features/ts-checkout'
    );
  });

  it('resolves UI libraries directly under libs/ui/<slug>', () => {
    expect(resolveLibraryDirectory('ui', 'ts', 'vue-vuetify')).toBe(
      'libs/ui/vue-vuetify'
    );
  });
});

describe('buildCanonicalTags', () => {
  it('uses scope-appropriate default type tag and deduplicates extra tags', () => {
    expect(
      buildCanonicalTags({
        scope: 'utils',
        lang: 'rust',
      })
    ).toEqual(['scope:utils', 'type:util', 'lang:rust']);

    expect(
      buildCanonicalTags({
        scope: 'data-access',
        type: 'interfaces',
        lang: 'py',
        extraTags: 'lang:py, domain:reflective , ',
      })
    ).toEqual([
      'scope:data-access',
      'type:interfaces',
      'lang:py',
      'domain:reflective',
    ]);

    expect(
      buildCanonicalTags({
        scope: 'ui',
        lang: 'ts',
        extraTags: ['framework:vue', 'ds:material'],
      })
    ).toEqual([
      'scope:ui',
      'type:ui',
      'lang:ts',
      'framework:vue',
      'ds:material',
    ]);
  });
});
