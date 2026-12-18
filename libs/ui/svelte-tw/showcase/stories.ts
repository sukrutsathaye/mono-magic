import { composeStories } from '@storybook/svelte-vite';
import type { Component } from 'svelte';

/** Atomic Design tier a component belongs to, taken from its folder. */
export type ShowcaseTier = 'Atoms' | 'Molecules' | 'Organisms' | 'Templates';

/** One live example on a component's detail page: a composed Storybook story. */
export interface ShowcaseStory {
  /** Stable id, unique across the catalog. */
  id: string;
  /** Human readable story name, e.g. "Loading State". */
  name: string;
  /** The composed story's render component; mount it with `props`. */
  Component: Component<Record<string, unknown>>;
  /** Props for `Component`: the story's args, render function and decorators. */
  props: Record<string, unknown>;
  /** Svelte markup usage generated from the story's args. */
  snippet: string;
}

/** A component in the showcase, with every story from its story file. */
export interface ShowcaseEntry {
  /** URL-safe id used by the `#/components/<id>` route. */
  id: string;
  /** Exported component name, e.g. `MagicButton`. */
  name: string;
  tier: ShowcaseTier;
  /** First paragraph of the story file's docs description. */
  description: string;
  stories: ShowcaseStory[];
}

interface StoryModule {
  default: {
    title?: string;
    component?: { name?: string; __name?: string };
    parameters?: { docs?: { description?: { component?: string } } };
  };
  [exportName: string]: unknown;
}

const TIERS: Record<string, ShowcaseTier> = {
  atoms: 'Atoms',
  molecules: 'Molecules',
  organisms: 'Organisms',
  templates: 'Templates',
};

/** Tier order used for the components grid. */
export const TIER_ORDER: readonly ShowcaseTier[] = ['Atoms', 'Molecules', 'Organisms', 'Templates'];

/** Story names shown first on a detail page; the rest follow alphabetically. */
const LEADING_STORIES = ['Default', 'Playground', 'Basic', 'Overview'];

/**
 * Orders stories so the default example comes first.
 *
 * @param a - A story export name.
 * @param b - Another story export name.
 * @returns A sort comparator result.
 */
export function compareStoryKeys(a: string, b: string): number {
  const rank = (key: string) => {
    const index = LEADING_STORIES.indexOf(key);
    return index === -1 ? LEADING_STORIES.length : index;
  };
  return rank(a) - rank(b) || a.localeCompare(b);
}

/**
 * Components whose examples use fixed-position overlays. Their stage is taller and
 * contains the overlay, so open dialogs and toasts stay inside their example.
 */
export const OVERLAY_COMPONENTS: ReadonlySet<string> = new Set(['MagicDialog', 'MagicToast']);

/**
 * Formats one prop value as Svelte markup attribute source.
 *
 * @param key - The prop name.
 * @param value - The prop value from the story args.
 * @returns The attribute, or `undefined` for values that have no useful literal form.
 */
export function formatProp(key: string, value: unknown): string | undefined {
  if (value === undefined || value === false || typeof value === 'function') return undefined;
  if (value === true) return key;
  if (typeof value === 'string') return `${key}=${JSON.stringify(value)}`;
  if (typeof value === 'number' || typeof value === 'bigint') return `${key}={${String(value)}}`;
  if (value instanceof Date) return `${key}={new Date(${JSON.stringify(value.toISOString())})}`;
  try {
    return `${key}={${JSON.stringify(value)}}`;
  } catch {
    return undefined;
  }
}

/**
 * Builds a Svelte markup usage snippet for a component from story args.
 *
 * @param name - The component's exported name.
 * @param args - The story's resolved args.
 * @returns A self-closing element, one prop per line when there are several.
 */
export function buildSnippet(name: string, args: Record<string, unknown>): string {
  const props = Object.entries(args)
    .map(([key, value]) => formatProp(key, value))
    .filter((prop): prop is string => prop !== undefined);
  if (props.length === 0) return `<${name} />`;
  if (props.join(' ').length <= 60) return `<${name} ${props.join(' ')} />`;
  return `<${name}\n${props.map((prop) => `  ${prop}`).join('\n')}\n/>`;
}

/**
 * Turns a story export key into a readable name.
 *
 * @param key - The story's export name, e.g. `LoadingState`.
 * @returns The spaced name, e.g. `Loading State`.
 */
export function storyLabel(key: string): string {
  return key.replace(/([a-z0-9])([A-Z])/g, '$1 $2');
}

/**
 * Turns a component name into its detail-page id.
 *
 * @param name - The exported name, e.g. `MagicDatePicker`.
 * @returns The kebab-case id without the `Magic` prefix, e.g. `date-picker`.
 */
export function entryId(name: string): string {
  return name
    .replace(/^Magic/, '')
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .toLowerCase();
}

function componentName(module: StoryModule, path: string): string {
  const component = module.default.component;
  const fromComponent = component?.__name ?? component?.name;
  if (fromComponent?.startsWith('Magic')) return fromComponent;
  // Production builds minify function names, so fall back to the stable story title.
  const title = (module.default.title ?? path).split('/').pop() ?? path;
  return `Magic${title.replace(/\s+/g, '')}`;
}

function firstParagraph(text: string | undefined): string {
  const paragraph = (text ?? '').trim().split('\n\n')[0] ?? '';
  return paragraph.replace(/\s+/g, ' ').replace(/`/g, '');
}

/**
 * Builds the showcase catalog from story modules, so every story in Storybook
 * is also a live example in the showcase.
 *
 * @param modules - Story modules keyed by their path under `src/lib`.
 * @returns Entries sorted by tier, then name.
 */
export function buildCatalog(modules: Record<string, StoryModule>): ShowcaseEntry[] {
  const entries = Object.entries(modules).flatMap(([path, module]): ShowcaseEntry[] => {
    const tier = TIERS[path.split('/lib/')[1]?.split('/')[0] ?? ''];
    if (!tier) return [];
    const name = componentName(module, path);
    const composed = composeStories(module as Parameters<typeof composeStories>[0]) as unknown as Record<
      string,
      { args?: Record<string, unknown>; Component: Component<Record<string, unknown>>; props: Record<string, unknown> }
    >;
    const stories = Object.entries(composed)
      .sort(([a], [b]) => compareStoryKeys(a, b))
      .map(([key, story]): ShowcaseStory => {
      const args = { ...(story.args ?? {}) };
      return {
        id: `${entryId(name)}--${entryId(key)}`,
        name: storyLabel(key),
        Component: story.Component,
        props: story.props,
        snippet: buildSnippet(name, args),
      };
    });
    return [
      {
        id: entryId(name),
        name,
        tier,
        description: firstParagraph(module.default.parameters?.docs?.description?.component),
        stories,
      },
    ];
  });
  return entries.sort(
    (a, b) => TIER_ORDER.indexOf(a.tier) - TIER_ORDER.indexOf(b.tier) || a.name.localeCompare(b.name),
  );
}

/** Every component story file in the library, loaded at build time. */
const STORY_MODULES = import.meta.glob<StoryModule>('../src/lib/**/*.stories.ts', { eager: true });

/** The showcase catalog: one entry per story file, one example per story. */
export const SHOWCASE_ENTRIES: readonly ShowcaseEntry[] = buildCatalog(STORY_MODULES);

/** Total number of live examples across the catalog. */
export const SHOWCASE_EXAMPLE_COUNT = SHOWCASE_ENTRIES.reduce((total, entry) => total + entry.stories.length, 0);
