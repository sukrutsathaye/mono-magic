import { readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { fireEvent, render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MagicPaperProvider } from '../src';
import { App } from './App';
import { buildSnippet, compareStoryKeys, entryId, formatProp, SHOWCASE_ENTRIES, SHOWCASE_EXAMPLE_COUNT, storyLabel } from './stories';
import { parseShowcaseHash, showcaseHref } from './navigation';

function storyFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = resolve(directory, entry.name);
    return entry.isDirectory() ? storyFiles(path) : entry.name.endsWith('.stories.tsx') ? [path] : [];
  });
}

describe('showcase catalog', () => {
  it('has one entry per story file and every story as a live example', () => {
    const files = storyFiles(resolve(import.meta.dirname, '../src/lib'));
    expect(SHOWCASE_ENTRIES).toHaveLength(files.length);
    expect(new Set(SHOWCASE_ENTRIES.map((entry) => entry.id)).size).toBe(files.length);
    for (const entry of SHOWCASE_ENTRIES) {
      expect(entry.name).toMatch(/^Magic\w+$/);
      expect(entry.stories.length, entry.name).toBeGreaterThan(0);
    }
    expect(SHOWCASE_EXAMPLE_COUNT).toBe(SHOWCASE_ENTRIES.reduce((total, entry) => total + entry.stories.length, 0));
  });

  it.each(SHOWCASE_ENTRIES.map((entry) => [entry.name, entry] as const))('renders every %s example', (_name, entry) => {
    for (const story of entry.stories) {
      const { Story } = story;
      const view = render(<MagicPaperProvider palette="azure-blue"><Story {...story.overrides} /></MagicPaperProvider>);
      // Overlays such as toasts render into a portal, so check the whole document.
      expect(document.body.querySelectorAll('*').length, story.name).toBeGreaterThan(1);
      view.unmount();
    }
  }, 30_000);
});

describe('showcase helpers', () => {
  it('formats props as JSX attributes', () => {
    expect(formatProp('label', 'Save')).toBe('label="Save"');
    expect(formatProp('disabled', true)).toBe('disabled');
    expect(formatProp('disabled', false)).toBeUndefined();
    expect(formatProp('count', 3)).toBe('count={3}');
    expect(formatProp('onClick', () => undefined)).toBeUndefined();
    expect(formatProp('items', [{ id: 'a' }])).toBe('items={[{"id":"a"}]}');
    expect(formatProp('date', new Date('2026-01-02T00:00:00.000Z'))).toBe('date={new Date("2026-01-02T00:00:00.000Z")}');
    expect(formatProp('icon', <span />)).toBe('icon={<…/>}');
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
    expect(showcaseHref('overview')).toBe('#/overview');
    expect(showcaseHref('components', 'button')).toBe('#/components/button');
  });

  it('applies theme onSurface color to card and icon labels in dark mode', () => {
    window.location.hash = '#/icons';
    const view = render(<App />);
    fireEvent.click(view.getByRole('button', { name: 'Deep Sea (Dark)' }));
    const iconMatches = view.getAllByText('auto_awesome');
    expect(iconMatches.length).toBeGreaterThanOrEqual(2);
    for (const element of iconMatches) {
      expect(element.style.color).not.toBe('');
      expect(element.style.color).not.toBe('rgb(0, 0, 0)');
    }
    fireEvent.click(view.getByRole('button', { name: 'Typography' }));
    fireEvent(window, new Event('hashchange'));
    const specimen = view.getByText('Design with clarity');
    expect(specimen.style.color).not.toBe('');
    expect(specimen.style.color).not.toBe('rgb(0, 0, 0)');
    fireEvent.click(view.getByRole('button', { name: 'Overview' }));
    fireEvent(window, new Event('hashchange'));
    const statLabel = view.getByText('Live examples');
    expect(statLabel.style.color).not.toBe('');
    expect(statLabel.style.color).not.toBe('rgb(0, 0, 0)');
    view.unmount();
    window.location.hash = '';
  });
});
