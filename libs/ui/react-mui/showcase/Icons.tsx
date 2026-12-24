import { useMemo, useState } from "react";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import MuiIcon from "@mui/material/Icon";
import { MAGIC_ICON_STYLE_CLASS, MAGIC_PALETTE_DEFINITIONS, MAGIC_SIZE_METRICS, MagicCard, MagicIcon, MagicTextInput, type MagicIconStyle } from "../src";
import { useShowcaseTheme } from "./theme-context";
import type { AtomicSize } from "@mono-magic/atomic-design-interfaces";
import { ShowcaseShell } from "./ShowcaseShell";
import { Caption, EmptyState, PageHeader, Section, Specimen } from "./primitives";

const ICONS = ["add", "arrow_back", "arrow_forward", "auto_awesome", "check", "check_circle", "chevron_left", "chevron_right", "close", "dark_mode", "delete", "density_medium", "edit", "error", "expand_less", "expand_more", "favorite", "filter_list", "help", "home", "info", "interests", "light_mode", "mail", "menu", "more_vert", "notifications", "palette", "person", "search", "search_off", "settings", "star", "text_fields", "visibility", "warning", "widgets"] as const;

export function IconsPage() {
  return <ShowcaseShell><IconsContent /></ShowcaseShell>;
}

function IconsContent() {
  const [query, setQuery] = useState("");
  const { palette } = useShowcaseTheme();
  const activeStyle = MAGIC_PALETTE_DEFINITIONS[palette].iconStyle;
  const filtered = useMemo(() => ICONS.filter((icon) => icon.includes(query.trim().toLowerCase())), [query]);
  return (
    <>
      <PageHeader eyebrow="FOUNDATIONS · ICONOGRAPHY" title="Material Icons, styled by the theme" description="MagicIcon accepts a Material Icons ligature or a custom React node. The active theme decides whether icons render filled, outlined, rounded, or sharp, so the same icon name works everywhere." />
      <Section title="Icon styles" description={`${MAGIC_PALETTE_DEFINITIONS[palette].displayName} uses ${activeStyle} icons. Switch theme in the header to see the index below change.`}>
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "repeat(2, minmax(0, 1fr))", md: "repeat(4, minmax(0, 1fr))" }, gap: 2 }}>
          {(Object.keys(MAGIC_ICON_STYLE_CLASS) as MagicIconStyle[]).map((style) => (
            <MagicCard key={style} appearance={style === activeStyle ? "raised" : "outlined"}>
              <Stack spacing={1.5}>
                <Stack direction="row" spacing={1.5} sx={{ color: style === activeStyle ? "primary.main" : "text.secondary" }}>
                  {["home", "favorite", "settings", "delete"].map((icon) => <MuiIcon key={icon} baseClassName={MAGIC_ICON_STYLE_CLASS[style]} aria-hidden>{icon}</MuiIcon>)}
                </Stack>
                <Typography variant="subtitle2" sx={{ textTransform: "capitalize" }}>{style}</Typography>
                <Caption>{Object.values(MAGIC_PALETTE_DEFINITIONS).filter((theme) => theme.iconStyle === style).map((theme) => theme.displayName.replace(/ \(.*\)$/, "")).join(" · ")}</Caption>
              </Stack>
            </MagicCard>
          ))}
        </Box>
      </Section>
      <Section title="Icon index">
        <Box sx={{ maxWidth: 560, mb: 3 }}><MagicTextInput ariaLabel="Search icons" placeholder="Search by icon name" value={query} onChange={setQuery} type="search" /></Box>
        {filtered.length ? <Box sx={{ display: "grid", gridTemplateColumns: { xs: "repeat(2, minmax(0, 1fr))", sm: "repeat(4, minmax(0, 1fr))", lg: "repeat(6, minmax(0, 1fr))" }, gap: 2 }}>
          {filtered.map((icon) => <MagicCard key={icon} appearance="outlined"><Stack spacing={1} sx={{ alignItems: "center", textAlign: "center", py: 1 }}><MagicIcon icon={icon} size="lg" /><Typography variant="caption" sx={{ overflowWrap: "anywhere" }}>{icon}</Typography></Stack></MagicCard>)}
        </Box> : <EmptyState title="No matching icons" detail={`No curated icon matches “${query}”. Try a shorter name.`} />}
      </Section>
      <Section title="Standard sizes" description="The same AtomicSize tokens drive controls and icons together.">
        <Stack direction="row" spacing={3} sx={{ flexWrap: "wrap" }} useFlexGap>
          {(Object.keys(MAGIC_SIZE_METRICS) as AtomicSize[]).map((size) => <Specimen key={size} label={`size="${size}" · ${MAGIC_SIZE_METRICS[size].iconSize}px`}><MagicIcon icon="favorite" size={size} color="primary" /></Specimen>)}
        </Stack>
      </Section>
      <Section title="Semantic colors" description="Use a ColorIntent rather than an explicit color value.">
        <Stack direction="row" spacing={3} sx={{ flexWrap: "wrap" }} useFlexGap>
          {(["primary", "secondary", "tertiary", "success", "warning", "error", "neutral"] as const).map((color) => <Specimen key={color} label={`color="${color}"`}><MagicIcon icon="check_circle" size="lg" color={color} /></Specimen>)}
        </Stack>
      </Section>
      <Caption>Import: MagicIcon · String icons use the bundled Material Icons family chosen by the active theme’s iconStyle.</Caption>
    </>
  );
}
