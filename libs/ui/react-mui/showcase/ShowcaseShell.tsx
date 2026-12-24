import type { MouseEvent, ReactNode } from "react";
import { showcaseHref, useShowcaseNavigation, type ShowcaseRoute } from "./navigation";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { alpha, useTheme } from "@mui/material/styles";
import {
  MAGIC_PALETTE_DEFINITIONS,
  MagicButton,
  MagicIcon,
  MagicMuiThemeProvider,
  MagicMenu,
  type MagicPaletteName,
} from "../src";
import { useShowcaseTheme } from "./theme-context";

const NAV_ITEMS: readonly { to: ShowcaseRoute; label: string; icon: string }[] = [
  { to: "/", label: "Overview", icon: "space_dashboard" },
  { to: "/colors", label: "Colors", icon: "palette" },
  { to: "/typography", label: "Typography", icon: "text_fields" },
  { to: "/icons", label: "Iconography", icon: "interests" },
  { to: "/components", label: "Components", icon: "widgets" },
];

export function ShowcaseShell({ children }: { children: ReactNode }) {
  const { palette } = useShowcaseTheme();
  return (
    <MagicMuiThemeProvider palette={palette}>
      <ShellContent>{children}</ShellContent>
    </MagicMuiThemeProvider>
  );
}

function ShellContent({ children }: { children: ReactNode }) {
  const theme = useTheme();
  const { currentPath, navigate } = useShowcaseNavigation();
  const { palette, setPalette, toggleMode } = useShowcaseTheme();
  const mode = MAGIC_PALETTE_DEFINITIONS[palette].mode;

  const go = (to: ShowcaseRoute) => (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    navigate(to);
  };

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default", color: "text.primary" }}>
      <Box component="header" sx={{
        position: "sticky", top: 0, zIndex: theme.zIndex.appBar,
        borderBottom: 1, borderColor: "divider",
        bgcolor: alpha(theme.palette.background.default, 0.92),
        backdropFilter: "blur(16px)",
      }}>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ p: 2, alignItems: { sm: "center" }, justifyContent: "space-between" }}>
          <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
            <Box sx={{ display: "grid", placeItems: "center", width: 40, height: 40, borderRadius: 3, bgcolor: "primary.main", color: "primary.contrastText" }}>
              <MagicIcon icon="auto_awesome" />
            </Box>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 700, lineHeight: 1.2 }}>Magic</Typography>
              <Typography variant="caption" color="text.secondary">Material 3 design system</Typography>
            </Box>
          </Stack>
          <Stack direction="row" spacing={1} sx={{ alignItems: "center", flexWrap: "wrap" }}>
            <MagicMenu
              ariaLabel="Choose preview theme"
              triggerLabel={MAGIC_PALETTE_DEFINITIONS[palette].displayName}
              triggerIcon="palette"
              triggerVariant="text"
              size="sm"
              items={Object.values(MAGIC_PALETTE_DEFINITIONS).map((item) => ({
                id: item.id,
                label: item.displayName,
                icon: item.id === palette ? "check" : "palette",
                role: "menuitemradio",
              }))}
              onItemSelect={(item) => setPalette(item.id as MagicPaletteName)}
            />
            <MagicButton
              kind="icon"
              variant="tonal"
              color="secondary"
              leadingIcon={mode === "dark" ? "light_mode" : "dark_mode"}
              ariaLabel={`Switch to ${mode === "dark" ? "light" : "dark"} theme`}
              onClick={toggleMode}
            />
          </Stack>
        </Stack>
      </Box>
      <Box sx={{ display: "flex", flexDirection: { xs: "column", md: "row" }, alignItems: "stretch" }}>
        <Box component="nav" aria-label="Showcase pages" sx={{
          flex: { md: "0 0 20%" }, p: { xs: 1.5, md: 3 }, minWidth: 0, maxWidth: "100%",
          borderRight: { md: 1 }, borderBottom: { xs: 1, md: 0 }, borderColor: "divider",
        }}>
          <Stack direction={{ xs: "row", md: "column" }} spacing={0.5} sx={{ overflowX: { xs: "auto", md: "visible" }, maxWidth: "100%", position: { md: "sticky" }, top: { md: 112 } }}>
            {NAV_ITEMS.map((item) => {
              const active = currentPath === item.to;
              return (
                <MagicButton
                  key={item.to}
                  href={showcaseHref(item.to)}
                  onClick={go(item.to)}
                  label={item.label}
                  leadingIcon={item.icon}
                  variant={active ? "tonal" : "text"}
                  color={active ? "primary" : "neutral"}
                  fullWidth
                  sx={{ justifyContent: "flex-start", flexShrink: 0, width: { xs: "auto", md: "100%" } }}
                />
              );
            })}
          </Stack>
        </Box>
        <Box component="main" sx={{ flex: 1, minWidth: 0, p: { xs: 2, sm: 3, md: 5 } }}>
          {children}
          <Box component="footer" sx={{ mt: 8, pt: 3, borderTop: 1, borderColor: "divider" }}>
            <Typography variant="caption" color="text.secondary">Ported from mono-magic · Built for consistent React product teams</Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
