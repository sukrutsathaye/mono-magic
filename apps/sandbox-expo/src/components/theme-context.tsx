import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  MagicPaperProvider,
  type MagicPaperPaletteName,
} from '@mono-magic/rn-paper';

/**
 * Shared theme controller state for the Expo sandbox app.
 */
export interface SandboxThemeContextValue {
  readonly palette: MagicPaperPaletteName;
  readonly setPalette: (palette: MagicPaperPaletteName) => void;
}

const SandboxThemeContext = createContext<SandboxThemeContextValue>({
  palette: 'azure-blue',
  setPalette: () => undefined,
});

/**
 * Provides reactive `MagicPaperProvider` palette state to all `expo-router` tabs.
 */
export function SandboxThemeProvider({
  initialPalette = 'azure-blue',
  children,
}: {
  readonly initialPalette?: MagicPaperPaletteName;
  readonly children: ReactNode;
}) {
  const [palette, setPalette] = useState<MagicPaperPaletteName>(initialPalette);
  const value = useMemo(() => ({ palette, setPalette }), [palette]);

  return (
    <SandboxThemeContext.Provider value={value}>
      <MagicPaperProvider palette={palette}>{children}</MagicPaperProvider>
    </SandboxThemeContext.Provider>
  );
}

/**
 * Hook for reading and switching the active `MagicPaperProvider` palette.
 */
export function useSandboxTheme(): SandboxThemeContextValue {
  return useContext(SandboxThemeContext);
}
