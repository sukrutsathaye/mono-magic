import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

/** Top-level showcase pages. */
export type ShowcaseRoute = '/' | '/colors' | '/typography' | '/icons' | '/components';

/** The page shown plus, on the components page, the selected component id. */
export interface ShowcaseLocation {
  page: ShowcaseRoute;
  componentId?: string;
}

interface ShowcaseNavigationValue {
  currentPath: ShowcaseRoute;
  componentId: string | undefined;
  navigate: (to: ShowcaseRoute, componentId?: string) => void;
}

const ShowcaseNavigation = createContext<ShowcaseNavigationValue | null>(null);
const ROUTES: readonly ShowcaseRoute[] = ['/', '/colors', '/typography', '/icons', '/components'];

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
  const [first = '', second] = hash.replace(/^#/, '').split('/').filter(Boolean);
  const page = `/${first}` === '/' ? '/' : (`/${first}` as ShowcaseRoute);
  if (!ROUTES.includes(page)) return { page: '/' };
  return page === '/components' && second ? { page, componentId: decodeURIComponent(second) } : { page };
}

/**
 * Builds the hash for a page and optional component.
 *
 * @param to - The page.
 * @param componentId - The component detail to open.
 * @returns A hash such as `#/components/button`.
 */
export function showcaseHref(to: ShowcaseRoute, componentId?: string): string {
  const base = to === '/' ? '#/' : `#${to}`;
  return componentId ? `${base}/${encodeURIComponent(componentId)}` : base;
}

/** Provides hash-based navigation to every showcase page. */
export function ShowcaseNavigationProvider({ children }: { children: ReactNode }) {
  const [location, setLocation] = useState<ShowcaseLocation>(() => parseShowcaseHash(window.location.hash));

  useEffect(() => {
    const onHashChange = () => {
      setLocation(parseShowcaseHash(window.location.hash));
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const value = useMemo<ShowcaseNavigationValue>(
    () => ({
      currentPath: location.page,
      componentId: location.componentId,
      navigate: (to, componentId) => {
        window.location.hash = showcaseHref(to, componentId);
      },
    }),
    [location],
  );

  return <ShowcaseNavigation.Provider value={value}>{children}</ShowcaseNavigation.Provider>;
}

/** Reads the current showcase page and the navigate function. */
export function useShowcaseNavigation() {
  const context = useContext(ShowcaseNavigation);
  if (!context) throw new Error('useShowcaseNavigation must be used inside ShowcaseNavigationProvider');
  return context;
}
