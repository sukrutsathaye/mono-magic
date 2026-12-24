import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { ShowcaseNavigationProvider } from './navigation';
import { ShowcaseThemeProvider } from './theme-context';

const root = document.getElementById('root');
if (!root) throw new Error('Showcase root element is missing');

createRoot(root).render(
  <StrictMode>
    <ShowcaseNavigationProvider>
      <ShowcaseThemeProvider>
        <App />
      </ShowcaseThemeProvider>
    </ShowcaseNavigationProvider>
  </StrictMode>,
);
