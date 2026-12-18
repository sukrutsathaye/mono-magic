import { readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { mount } from '@vue/test-utils';
import { h } from 'vue';
import { describe, expect, it } from 'vitest';
import { createMagicVuetify } from '../src';
import { parseShowcaseHash, showcaseHref } from './navigation';
import {
  attributeName,
  buildSnippet,
  compareStoryKeys,
  entryId,
  formatProp,
  SHOWCASE_ENTRIES,
  SHOWCASE_EXAMPLE_COUNT,
  storyLabel,
} from './stories';

const TIER_FOLDERS = ['atoms', 'molecules', 'organisms', 'templates'];

function storyFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = resolve(directory, entry.name);
    return entry.isDirectory() ? storyFiles(path) : entry.name.endsWith('.stories.ts') ? [path] : [];
  });
}

describe('showcase catalog', () => {
  it('has one entry per component story file and every story as a live example', () => {
    const root = resolve(import.meta.dirname, '../src/lib');
    const files = TIER_FOLDERS.flatMap((folder) => {
      try {
        return storyFiles(resolve(root, folder));
      } catch {
        return [];
      }
    });
    expect(SHOWCASE_ENTRIES).toHaveLength(files.length);
    expect(new Set(SHOWCASE_ENTRIES.map((entry) => entry.id)).size).toBe(files.length);
    for (const entry of SHOWCASE_ENTRIES) {
      expect(entry.name).toMatch(/^Magic\w+$/);
      expect(entry.stories.length, entry.name).toBeGreaterThan(0);
    }
    expect(SHOWCASE_EXAMPLE_COUNT).toBe(SHOWCASE_ENTRIES.reduce((total, entry) => total + entry.stories.length, 0));
  });

  it.each(SHOWCASE_ENTRIES.map((entry) => [entry.name, entry] as const))(
    'renders every %s example',
    (_name, entry) => {
      for (const story of entry.stories) {
        const wrapper = mount({ render: () => h(story.Story, story.overrides) }, {
          attachTo: document.body,
          global: { plugins: [createMagicVuetify()] },
        });
        expect(document.body.querySelectorAll('*').length, story.name).toBeGreaterThan(1);
        wrapper.unmount();
      }
    },
    30_000,
  );
});

describe('showcase helpers', () => {
  it('formats props as Vue template attributes', () => {
    expect(attributeName('leadingIcon')).toBe('leading-icon');
    expect(formatProp('label', 'Save')).toBe('label="Save"');
    expect(formatProp('disabled', true)).toBe('disabled');
    expect(formatProp('disabled', false)).toBeUndefined();
    expect(formatProp('onClick', 'listener')).toBeUndefined();
    expect(formatProp('count', 3)).toBe(':count="3"');
    expect(formatProp('items', [{ id: 'a' }])).toBe(`:items='[{"id":"a"}]'`);
    expect(formatProp('date', new Date('2026-01-02T00:00:00.000Z'))).toBe(`:date="new Date('2026-01-02T00:00:00.000Z')"`);
    const circular: Record<string, unknown> = {};
    circular['self'] = circular;
    expect(formatProp('value', circular)).toBeUndefined();
  });

  it('builds inline and multi-line snippets', () => {
    expect(buildSnippet('MagicBadge', {})).toBe('<MagicBadge />');
    expect(buildSnippet('MagicButton', { label: 'Save' })).toBe('<MagicButton label="Save" />');
    expect(buildSnippet('MagicCard', { title: 'A long card title', subtitle: 'An even longer subtitle text' })).toBe(
      '<MagicCard\n  title="A long card title"\n  subtitle="An even longer subtitle text"\n/>',
    );
  });

  it('names stories and ids readably and puts the default first', () => {
    expect(storyLabel('LoadingState')).toBe('Loading State');
    expect(entryId('MagicDatePicker')).toBe('date-picker');
    expect(['Colors', 'Playground', 'Default'].sort(compareStoryKeys)).toEqual(['Default', 'Playground', 'Colors']);
  });

  it('routes with the hash so Pages sub-paths and reloads work', () => {
    expect(parseShowcaseHash('')).toEqual({ page: 'overview' });
    expect(parseShowcaseHash('#/colors')).toEqual({ page: 'colors' });
    expect(parseShowcaseHash('#/components/date-picker')).toEqual({ page: 'components', componentId: 'date-picker' });
    expect(parseShowcaseHash('#/nowhere')).toEqual({ page: 'overview' });
    expect(showcaseHref('components', 'button')).toBe('#/components/button');
  });
});
