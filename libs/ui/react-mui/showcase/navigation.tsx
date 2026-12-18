import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export type ShowcaseRoute = '/' | '/colors' | '/typography' | '/icons' | '/components';

interface ShowcaseNavigationValue {
  currentPath: ShowcaseRoute;
  navigate: (to: ShowcaseRoute) => void;
}

const ShowcaseNavigation = createContext<ShowcaseNavigationValue | null>(null);
const ROUTES: readonly ShowcaseRoute[] = ['/', '/colors', '/typography', '/icons', '/components'];

function currentRoute(): ShowcaseRoute {
  const path = window.location.pathname.replace(/\/$/, '') || '/';
  return ROUTES.includes(path as ShowcaseRoute) ? (path as ShowcaseRoute) : '/';
}

export function ShowcaseNavigationProvider({ children }: { children: ReactNode }) {
  const [currentPath, setCurrentPath] = useState<ShowcaseRoute>(currentRoute);

  useEffect(() => {
    const onPopState = () => setCurrentPath(currentRoute());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const value = useMemo<ShowcaseNavigationValue>(() => ({
    currentPath,
    navigate: (to) => {
      if (to === currentPath) return;
      window.history.pushState({}, '', to);
      setCurrentPath(to);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
  }), [currentPath]);

  return <ShowcaseNavigation.Provider value={value}>{children}</ShowcaseNavigation.Provider>;
}

export function useShowcaseNavigation() {
  const context = useContext(ShowcaseNavigation);
  if (!context) throw new Error('useShowcaseNavigation must be used inside ShowcaseNavigationProvider');
  return context;
}
