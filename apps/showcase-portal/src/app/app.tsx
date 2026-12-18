import { useEffect, useMemo, useState } from 'react';
import { Box, Button, Container, CssBaseline, Stack, Typography } from '@mui/material';
import type { MagicNavItem, MagicThemeMode } from '@mono-magic/atomic-design-interfaces';
import { MagicMuiThemeProvider, MagicNavbar } from '@mono-magic/react-mui';
import { CoverageExplorer } from './coverage-explorer';
import { PortalCardGrid } from './portal-card-grid';
import { DEFAULT_PORTAL_MANIFEST, type PortalManifest } from './portal-types';

/** Portal brand shown in the navbar, page title and footer. */
export const PORTAL_TITLE = 'The Magic Atlas';

type PortalView = 'showcases' | 'libraries' | 'apps' | 'coverage' | 'graph';

const VIEWS: readonly PortalView[] = ['showcases', 'libraries', 'apps', 'coverage', 'graph'];

/**
 * Maps a location hash such as `#/apps` to a portal view (UI libraries by default).
 *
 * @param hash - `window.location.hash`.
 * @returns The view to show.
 */
export function resolveViewFromHash(hash: string): PortalView {
  return VIEWS.find((view) => hash.startsWith(`#/${view}`)) ?? 'showcases';
}

const THEME_STORAGE_KEY = 'mono-magic-portal-theme';

function readInitialThemeMode(): MagicThemeMode {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'light' || stored === 'dark' || stored === 'system') {
      return stored;
    }
  } catch {
    // Ignore storage access errors in restricted environments.
  }
  return 'system';
}

function resolvePalette(mode: MagicThemeMode): 'azure-blue' | 'dark-theme' {
  if (mode === 'dark') return 'dark-theme';
  if (mode === 'light') return 'azure-blue';
  const prefersDark =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches;
  return prefersDark ? 'dark-theme' : 'azure-blue';
}

/**
 * Root `apps/showcase-portal` application ("The Magic Atlas"): UI library, library
 * and app cards with per-card actions, the coverage explorer and the Nx graph,
 * on `@mono-magic/react-mui` with persisted Light / Dark / System theming.
 */
export function App({
  initialManifest,
}: {
  readonly initialManifest?: PortalManifest;
} = {}) {
  const [manifest, setManifest] = useState<PortalManifest>(
    initialManifest ?? DEFAULT_PORTAL_MANIFEST
  );
  const [activeView, setActiveView] = useState<PortalView>(() =>
    typeof window !== 'undefined'
      ? resolveViewFromHash(window.location.hash)
      : 'showcases'
  );
  const [themeMode, setThemeMode] = useState<MagicThemeMode>(readInitialThemeMode);

  useEffect(() => {
    const syncViewFromHash = () => {
      setActiveView(resolveViewFromHash(window.location.hash));
    };
    window.addEventListener('hashchange', syncViewFromHash);
    return () => {
      window.removeEventListener('hashchange', syncViewFromHash);
    };
  }, []);

  useEffect(() => {
    if (initialManifest) return;
    let active = true;
    fetch('./portal-manifest.json')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: PortalManifest | null) => {
        if (active && data && Array.isArray(data.showcases) && Array.isArray(data.coverage)) {
          setManifest(data);
        }
      })
      .catch(() => {
        // Keep DEFAULT_PORTAL_MANIFEST when running without generated manifest.
      });
    return () => {
      active = false;
    };
  }, [initialManifest]);

  const handleThemeChange = (next: MagicThemeMode) => {
    setThemeMode(next);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Ignore storage write errors.
    }
  };

  const uiLibraries = useMemo(
    () => manifest.showcases.filter((card) => card.category !== 'app'),
    [manifest.showcases],
  );
  const apps = useMemo(
    () => manifest.showcases.filter((card) => card.category === 'app'),
    [manifest.showcases],
  );
  const libraries = manifest.libraries ?? [];

  useEffect(() => {
    document.title = `${PORTAL_TITLE} · mono-magic`;
  }, []);

  const navItems = useMemo<readonly MagicNavItem[]>(
    () => [
      {
        id: 'showcases',
        label: 'UI Libraries',
        href: '#/showcases',
        badgeCount: uiLibraries.length,
        active: activeView === 'showcases',
      },
      {
        id: 'libraries',
        label: 'Libraries',
        href: '#/libraries',
        badgeCount: libraries.length,
        active: activeView === 'libraries',
      },
      {
        id: 'apps',
        label: 'Apps',
        href: '#/apps',
        badgeCount: apps.length,
        active: activeView === 'apps',
      },
      {
        id: 'coverage',
        label: 'Coverage Report',
        href: '#/coverage',
        badgeCount: manifest.coverage.length,
        active: activeView === 'coverage',
      },
      {
        id: 'graph',
        label: 'Project Graph',
        href: '#/graph',
        active: activeView === 'graph',
      },
    ],
    [activeView, uiLibraries.length, libraries.length, apps.length, manifest.coverage.length]
  );

  const palette = resolvePalette(themeMode);

  return (
    <MagicMuiThemeProvider palette={palette}>
      <CssBaseline />
      <Box
        sx={{
          minHeight: '100vh',
          bgcolor: 'background.default',
          color: 'text.primary',
          display: 'flex',
          flexDirection: 'column',
        }}
        data-testid="showcase-portal-root"
        data-theme-mode={themeMode}
      >
        <MagicNavbar
          brandTitle={PORTAL_TITLE}
          items={navItems}
          sticky
          elevated
          themeMode={themeMode}
          onThemeModeChange={handleThemeChange}
          onNavigate={(item) => {
            const nextView: PortalView = VIEWS.find((view) => view === item.id) ?? 'showcases';
            setActiveView(nextView);
            window.location.hash = `#/${nextView}`;
          }}
        />

        <Container maxWidth="lg" sx={{ py: 4, flex: 1 }}>
          {activeView === 'showcases' && (
            <PortalCardGrid
              testId="ui-libraries-view"
              title="UI Libraries"
              subtitle="One design system, six frameworks: browse each library's Storybook, its design-system showcase and its test reports."
              cards={uiLibraries}
              emptyText="No UI library showcases are deployed yet."
            />
          )}
          {activeView === 'libraries' && (
            <PortalCardGrid
              testId="libraries-view"
              title="Libraries"
              subtitle="Data-access providers, utilities and contracts across TypeScript, Python, Go and Rust, with their test reports."
              cards={libraries}
              emptyText="No library reports are available yet."
            />
          )}
          {activeView === 'apps' && (
            <PortalCardGrid
              testId="apps-view"
              title="Apps"
              subtitle="Live apps and playgrounds built from the shared libraries."
              cards={apps}
              emptyText="No apps are deployed yet."
            />
          )}
          {activeView === 'coverage' && (
            <CoverageExplorer projects={manifest.coverage} />
          )}
          {activeView === 'graph' && (
            <Stack spacing={2} data-testid="project-graph-view">
              <Stack
                direction="row"
                sx={{
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 2,
                }}
              >
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 700 }}>
                    Nx Workspace Project Graph
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Interactive dependency graph generated from the latest workspace state.
                  </Typography>
                </Box>
                <Button
                  variant="outlined"
                  size="small"
                  component="a"
                  href="./graph/index.html"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open Fullscreen
                </Button>
              </Stack>
              <Box
                component="iframe"
                src="./graph/index.html"
                title="Nx Workspace Project Graph"
                sx={{
                  width: '100%',
                  height: '72vh',
                  minHeight: 520,
                  border: 1,
                  borderColor: 'divider',
                  borderRadius: 2,
                  bgcolor: 'background.paper',
                }}
              />
            </Stack>
          )}
        </Container>

        <Box
          component="footer"
          sx={{
            py: 2,
            px: 3,
            borderTop: 1,
            borderColor: 'divider',
            textAlign: 'center',
          }}
        >
          <Typography variant="caption" color="text.secondary">
            {PORTAL_TITLE} · mono-magic · Manifest: {manifest.generatedAt}
          </Typography>
        </Box>
      </Box>
    </MagicMuiThemeProvider>
  );
}

export default App;
