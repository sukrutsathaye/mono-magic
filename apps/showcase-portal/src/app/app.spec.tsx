import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from './app';
import { DEFAULT_PORTAL_MANIFEST } from './portal-types';

describe('showcase-portal App', () => {
  beforeEach(() => {
    if (typeof window.localStorage?.clear !== 'function') {
      const store = new Map<string, string>();
      Object.defineProperty(window, 'localStorage', {
        configurable: true,
        value: {
          getItem: (key: string) => store.get(key) ?? null,
          setItem: (key: string, value: string) => {
            store.set(key, String(value));
          },
          removeItem: (key: string) => {
            store.delete(key);
          },
          clear: () => {
            store.clear();
          },
          key: (index: number) => Array.from(store.keys())[index] ?? null,
          get length() {
            return store.size;
          },
        },
      });
    }
    window.localStorage.clear();
    window.location.hash = '';
  });

  it('renders Showcases view by default using MagicShowcaseCatalog', () => {
    render(<App initialManifest={DEFAULT_PORTAL_MANIFEST} />);

    expect(screen.getByText('mono-magic Portal')).toBeTruthy();
    expect(screen.getByText('Polyglot UI Showcases')).toBeTruthy();
    expect(screen.getByText('React + MUI v9')).toBeTruthy();
    expect(screen.getByText('Flutter + Material 3')).toBeTruthy();
  });

  it('switches to Coverage Report view, filters by domain, and expands per-file rows', () => {
    render(<App initialManifest={DEFAULT_PORTAL_MANIFEST} />);

    fireEvent.click(screen.getByText('Coverage Report'));
    expect(screen.getByTestId('coverage-explorer')).toBeTruthy();
    expect(screen.getByText('react-mui')).toBeTruthy();
    expect(screen.getByText('utils-ts-core')).toBeTruthy();

    // Filter to utils domain
    fireEvent.click(screen.getByRole('option', { name: 'utils' }));
    expect(screen.getByText('utils-ts-core')).toBeTruthy();
    expect(screen.queryByText('react-mui')).toBeNull();

    // Switch back to All Domains and expand react-mui per-file drill-down
    fireEvent.click(screen.getByRole('option', { name: 'All Domains' }));
    const expandButtons = screen.getAllByRole('button', { name: /expand row/i });
    fireEvent.click(expandButtons[0]);
    expect(screen.getByText('src/lib/organisms/navbar/navbar.tsx')).toBeTruthy();
  });

  it('cycles Light / Dark / System theme mode and persists preference', () => {
    render(<App initialManifest={DEFAULT_PORTAL_MANIFEST} />);

    const root = screen.getByTestId('showcase-portal-root');
    expect(root.getAttribute('data-theme-mode')).toBe('system');

    const themeButton = screen.getByRole('button', { name: /theme/i });
    fireEvent.click(themeButton);
    expect(root.getAttribute('data-theme-mode')).toBe('light');
    expect(window.localStorage.getItem('mono-magic-portal-theme')).toBe('light');

    fireEvent.click(themeButton);
    expect(root.getAttribute('data-theme-mode')).toBe('dark');
    expect(window.localStorage.getItem('mono-magic-portal-theme')).toBe('dark');
  });

  it('loads ./portal-manifest.json at runtime, restores persisted dark theme, and handles #/coverage hash', async () => {
    window.localStorage.setItem('mono-magic-portal-theme', 'dark');
    window.location.hash = '#/coverage';
    const originalFetch = globalThis.fetch;
    globalThis.fetch = (async () => ({
      ok: true,
      json: async () => ({
        ...DEFAULT_PORTAL_MANIFEST,
        generatedAt: 'ci-build-123',
      }),
    })) as unknown as typeof fetch;

    try {
      render(<App />);
      expect(screen.getByTestId('showcase-portal-root').getAttribute('data-theme-mode')).toBe('dark');
      expect(screen.getByTestId('coverage-explorer')).toBeTruthy();
      expect(await screen.findByText(/Manifest: ci-build-123/i)).toBeTruthy();

      // Expand ng-mat (empty files array) to verify fallback message
      const expandButtons = screen.getAllByRole('button', { name: /expand row/i });
      fireEvent.click(expandButtons[1]);
      expect(screen.getByText(/Summary metrics loaded from coverage-metrics.json/i)).toBeTruthy();

      // Navigate back to Showcases
      fireEvent.click(screen.getByText('Showcases'));
      expect(screen.getByText('Polyglot UI Showcases')).toBeTruthy();
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it('switches to Project Graph view and supports #/graph hash', () => {
    window.location.hash = '#/graph';
    render(<App initialManifest={DEFAULT_PORTAL_MANIFEST} />);

    expect(screen.getByTestId('project-graph-view')).toBeTruthy();
    const iframe = screen.getByTitle('Nx Workspace Project Graph');
    expect(iframe.getAttribute('src')).toBe('./graph/index.html');
    expect(screen.getByRole('link', { name: 'Open Fullscreen' }).getAttribute('href')).toBe(
      './graph/index.html'
    );

    fireEvent.click(screen.getByText('Showcases'));
    expect(screen.getByText('Polyglot UI Showcases')).toBeTruthy();

    fireEvent.click(screen.getByText('Project Graph'));
    expect(screen.getByTestId('project-graph-view')).toBeTruthy();
    expect(window.location.hash).toBe('#/graph');
  });
});
