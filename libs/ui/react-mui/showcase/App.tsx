import { useEffect } from 'react';
import { OverviewPage } from './Overview';
import { ColorsPage } from './Colors';
import { TypographyPage } from './TypographyPage';
import { IconsPage } from './Icons';
import { ComponentsPage } from './Components';
import { useShowcaseNavigation } from './navigation';

const TITLES = {
  '/': 'Overview · Magic React',
  '/colors': 'Colors · Magic React',
  '/typography': 'Typography · Magic React',
  '/icons': 'Iconography · Magic React',
  '/components': 'Components · Magic React',
} as const;

export function App() {
  const { currentPath } = useShowcaseNavigation();

  useEffect(() => {
    document.title = TITLES[currentPath];
  }, [currentPath]);

  switch (currentPath) {
    case '/colors': return <ColorsPage />;
    case '/typography': return <TypographyPage />;
    case '/icons': return <IconsPage />;
    case '/components': return <ComponentsPage />;
    default: return <OverviewPage />;
  }
}
