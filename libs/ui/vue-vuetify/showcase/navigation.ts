import { onBeforeUnmount, onMounted, ref, type Ref } from 'vue';

/** Top-level showcase pages. */
export type Page = 'overview' | 'colors' | 'typography' | 'icons' | 'components';

/** The page shown plus, on the components page, the selected component id. */
export interface ShowcaseLocation {
  page: Page;
  componentId?: string;
}

const PAGES: readonly Page[] = ['overview', 'colors', 'typography', 'icons', 'components'];

/**
 * Parses a location hash such as `#/components/button`.
 *
 * Hash routing keeps every page working when the showcase is served from a
 * sub-path (GitHub Pages) and when a deep link is reloaded.
 *
 * @param hash - The `location.hash` value.
 * @returns The page and optional component id; unknown pages fall back to the overview.
 */
export function parseShowcaseHash(hash: string): ShowcaseLocation {
  const [first = 'overview', second] = hash.replace(/^#/, '').split('/').filter(Boolean);
  const page = PAGES.find((candidate) => candidate === first);
  if (!page) return { page: 'overview' };
  return page === 'components' && second ? { page, componentId: decodeURIComponent(second) } : { page };
}

/**
 * Builds the hash for a page and optional component.
 *
 * @param page - The page.
 * @param componentId - The component detail to open.
 * @returns A hash such as `#/components/button`.
 */
export function showcaseHref(page: Page, componentId?: string): string {
  return componentId ? `#/${page}/${encodeURIComponent(componentId)}` : `#/${page}`;
}

/**
 * Tracks the showcase location in the URL hash.
 *
 * @returns A reactive location that follows `hashchange` events.
 */
export function useShowcaseLocation(): Ref<ShowcaseLocation> {
  const location = ref<ShowcaseLocation>(parseShowcaseHash(window.location.hash));
  const onHashChange = () => {
    location.value = parseShowcaseHash(window.location.hash);
    window.scrollTo({ top: 0 });
  };
  onMounted(() => window.addEventListener('hashchange', onHashChange));
  onBeforeUnmount(() => window.removeEventListener('hashchange', onHashChange));
  return location;
}
