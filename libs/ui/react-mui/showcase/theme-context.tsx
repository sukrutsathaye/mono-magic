import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import {
  MAGIC_PALETTE_DEFINITIONS,
  type MagicPaletteName,
} from "../src";

interface ShowcaseThemeContextValue {
  palette: MagicPaletteName;
  setPalette: (palette: MagicPaletteName) => void;
  toggleMode: () => void;
}

const ShowcaseThemeContext = createContext<ShowcaseThemeContextValue | null>(null);

export function ShowcaseThemeProvider({ children }: { children: ReactNode }) {
  const [palette, setPalette] = useState<MagicPaletteName>("azure-blue");

  const value = useMemo<ShowcaseThemeContextValue>(() => ({
    palette,
    setPalette,
    toggleMode: () => {
      setPalette((current) =>
        MAGIC_PALETTE_DEFINITIONS[current].mode === "dark" ? "azure-blue" : "dark-theme",
      );
    },
  }), [palette]);

  return <ShowcaseThemeContext.Provider value={value}>{children}</ShowcaseThemeContext.Provider>;
}

export function useShowcaseTheme() {
  const context = useContext(ShowcaseThemeContext);
  if (!context) {
    throw new Error("useShowcaseTheme must be used inside ShowcaseThemeProvider");
  }
  return context;
}
