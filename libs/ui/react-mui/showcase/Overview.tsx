import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import {
  MAGIC_PALETTE_DEFINITIONS,
  MAGIC_SIZE_METRICS,
  MagicButton,
  MagicCard,
  MagicChip,
  MagicIcon,
  type MagicPaletteName,
} from "../src";
import { ShowcaseShell } from "./ShowcaseShell";
import { Caption, PageHeader, Section } from "./primitives";
import { useShowcaseTheme } from "./theme-context";
import { SHOWCASE_ENTRIES, SHOWCASE_EXAMPLE_COUNT } from "./stories";
import { showcaseHref, useShowcaseNavigation } from "./navigation";

const fontName = (stack: string) => (stack.split(",")[0] ?? stack).replace(/"/g, "").trim();

export function OverviewPage() {
  return <ShowcaseShell><OverviewContent /></ShowcaseShell>;
}

function OverviewContent() {
  const { palette, setPalette } = useShowcaseTheme();
  const { navigate } = useShowcaseNavigation();
  const stats = [
    { value: String(SHOWCASE_ENTRIES.length), label: "Components", icon: "widgets" },
    { value: String(SHOWCASE_EXAMPLE_COUNT), label: "Live examples", icon: "preview" },
    { value: String(Object.keys(MAGIC_PALETTE_DEFINITIONS).length), label: "Themes", icon: "palette" },
  ];

  return (
    <>
      <PageHeader
        eyebrow="MONO-MAGIC · REACT MATERIAL"
        title="One language for every product surface."
        description="Magic pairs Material 3 color, type, shape, and motion with accessible React components and shared cross-platform contracts. Explore the foundations, then try every component live."
      />
      <Stack direction="row" spacing={1.5} sx={{ flexWrap: "wrap", mb: 5 }} useFlexGap>
        <MagicButton href={showcaseHref("/components")} label="Explore components" trailingIcon="arrow_forward" onClick={(event) => { event.preventDefault(); navigate("/components"); }} />
        <MagicButton href={showcaseHref("/colors")} label="Review color roles" variant="outlined" leadingIcon="palette" onClick={(event) => { event.preventDefault(); navigate("/colors"); }} />
      </Stack>

      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(3, minmax(0, 1fr))" }, gap: 2, mb: 6 }}>
        {stats.map((stat) => (
          <MagicCard key={stat.label} appearance="outlined">
            <Stack direction="row" spacing={2} sx={{ alignItems: "center" }}>
              <Box sx={{ p: 1.5, borderRadius: 3, bgcolor: "primary.main", color: "primary.contrastText" }}><MagicIcon icon={stat.icon} size="lg" /></Box>
              <Box><Typography variant="h4" sx={{ fontWeight: 700 }}>{stat.value}</Typography><Typography variant="body2" color="text.secondary">{stat.label}</Typography></Box>
            </Stack>
          </MagicCard>
        ))}
      </Box>

      <Section title="Themes with a point of view" description="Every theme pairs a color story with its own typefaces, icon style, and corner rounding. Select one to apply it across the entire showcase.">
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))", xl: "repeat(3, minmax(0, 1fr))" }, gap: 2 }}>
          {Object.values(MAGIC_PALETTE_DEFINITIONS).map((definition) => (
            <MagicCard
              key={definition.id}
              appearance={palette === definition.id ? "raised" : "outlined"}
              title={definition.displayName}
              subtitle={`${definition.mode} · ${definition.id}`}
              content={definition.description}
              actions={[{ id: `apply-${definition.id}`, label: palette === definition.id ? "Current theme" : "Apply theme", icon: palette === definition.id ? "check" : "swap_horiz", disabled: palette === definition.id }]}
              variant="with-actions"
              onActionClick={() => setPalette(definition.id as MagicPaletteName)}
              mediaSlot={
                <Box sx={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", height: 64 }}>
                  {[definition.primary, definition.secondary, definition.tertiary, definition.surface].map((color, index) => <Box key={`${color}-${index}`} sx={{ bgcolor: color }} />)}
                </Box>
              }
            >
              <Caption>{fontName(definition.typography.display)} headings · {fontName(definition.typography.body)} body · {definition.iconStyle} icons · {definition.radius}px corners</Caption>
            </MagicCard>
          ))}
        </Box>
      </Section>

      <Section title="Contract-first Atomic Design" description="Shared APIs keep the React library aligned with the other mono-magic implementations.">
        <MagicCard appearance="outlined">
          <Stack spacing={3}>
            <MagicChip variant="basic" chips={["Atoms", "Molecules", "Organisms"].map((label, index) => ({ id: label, label, leadingIcon: ["toll", "hub", "account_tree"][index] }))} />
            <Typography variant="body1">Start with accessible primitives, compose meaningful product patterns, and keep visual decisions in the theme rather than in one-off screens.</Typography>
            <Box>
              <Typography variant="subtitle2">Shared size scale</Typography>
              <Stack direction="row" spacing={2} sx={{ mt: 1, flexWrap: "wrap" }} useFlexGap>
                {Object.entries(MAGIC_SIZE_METRICS).map(([size, metric]) => <Box key={size}><Typography variant="button">{size.toUpperCase()}</Typography><Caption>{metric.height}px control · {metric.iconSize}px icon</Caption></Box>)}
              </Stack>
            </Box>
          </Stack>
        </MagicCard>
      </Section>
    </>
  );
}
