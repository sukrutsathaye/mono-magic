import Box from "@mui/material/Box";
import Link from "@mui/material/Link";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { MAGIC_PALETTE_DEFINITIONS, MagicCard, MagicChip } from "../src";
import { useShowcaseTheme } from "./theme-context";
import { showcaseHref, useShowcaseNavigation } from "./navigation";
import { ShowcaseShell } from "./ShowcaseShell";
import { Caption, PageHeader, Section } from "./primitives";

const TYPE_STYLES = [
  { variant: "h1", label: "Headline 1", sample: "Design with clarity" },
  { variant: "h2", label: "Headline 2", sample: "Build a coherent product" },
  { variant: "h3", label: "Headline 3", sample: "Workspace overview" },
  { variant: "h4", label: "Headline 4", sample: "Quarterly planning" },
  { variant: "h5", label: "Headline 5", sample: "Team activity" },
  { variant: "h6", label: "Headline 6", sample: "Project details" },
  { variant: "subtitle1", label: "Subtitle 1", sample: "A shared language for designers and engineers" },
  { variant: "subtitle2", label: "Subtitle 2", sample: "Release readiness checklist" },
  { variant: "body1", label: "Body 1", sample: "Magic keeps product interfaces consistent by pairing reusable components with semantic design tokens." },
  { variant: "body2", label: "Body 2", sample: "Review the latest changes before sharing this workspace with your team." },
  { variant: "button", label: "Button", sample: "Save changes" },
  { variant: "caption", label: "Caption", sample: "Updated 12 minutes ago by Maya Chen" },
  { variant: "overline", label: "Overline", sample: "DESIGN FOUNDATIONS" },
] as const;

export function TypographyPage() {
  return <ShowcaseShell><TypographyContent /></ShowcaseShell>;
}

const fontName = (stack: string) => (stack.split(",")[0] ?? stack).replace(/"/g, "").trim();

const FONT_FAMILIES = [
  { stack: '"Roboto", sans-serif', name: "Roboto", weights: "100–900", role: "Material's neutral workhorse for default product UI." },
  { stack: '"Inter", sans-serif', name: "Inter", weights: "100–900", role: "Crisp and compact for dense, data-heavy screens." },
  { stack: '"Plus Jakarta Sans", sans-serif', name: "Plus Jakarta Sans", weights: "200–800", role: "Friendly geometric shapes for consumer flows." },
  { stack: '"Space Grotesk", sans-serif', name: "Space Grotesk", weights: "300–700", role: "Technical character for developer and night themes." },
  { stack: '"Fraunces", serif', name: "Fraunces", weights: "100–900", role: "A warm display serif for editorial headings." },
] as const;

function TypographyContent() {
  const { palette } = useShowcaseTheme();
  const { navigate } = useShowcaseNavigation();
  const definition = MAGIC_PALETTE_DEFINITIONS[palette];
  const themes = Object.values(MAGIC_PALETTE_DEFINITIONS);
  return (
    <>
      <PageHeader eyebrow="FOUNDATIONS · TYPOGRAPHY" title="Type that follows the theme" description="Each theme chooses a heading face and a body face. Product code uses Typography variants, so switching theme changes the typefaces without touching a screen." />
      <Section title="Active pairing" description={`${definition.displayName} — switch theme in the header to compare pairings.`}>
        <MagicCard appearance="outlined">
          <Stack direction={{ xs: "column", md: "row" }} spacing={4}>
            <Box sx={{ flex: 1 }}><Typography variant="h3">{fontName(definition.typography.display)}</Typography><Caption>theme.typography.h1–h6 · headings</Caption></Box>
            <Box sx={{ flex: 1 }}><Typography variant="h5" component="p" sx={{ fontFamily: definition.typography.body }}>{fontName(definition.typography.body)}</Typography><Typography variant="body1">Body copy, labels, and controls share one face so forms and tables stay calm and legible.</Typography><Caption>theme.typography.fontFamily · body and controls</Caption></Box>
          </Stack>
        </MagicCard>
      </Section>
      <Section title="Bundled typefaces" description="All five families ship with the library as variable fonts; a theme only downloads the ones it uses.">
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "repeat(2, minmax(0, 1fr))" }, gap: 2 }}>
          {FONT_FAMILIES.map((font) => {
            const usedBy = themes.filter((theme) => fontName(theme.typography.display) === font.name || fontName(theme.typography.body) === font.name);
            return (
              <MagicCard key={font.name} appearance="outlined">
                <Stack spacing={1.5}>
                  <Typography variant="h4" component="p" sx={{ fontFamily: font.stack }}>{font.name}</Typography>
                  <Typography variant="body2" sx={{ fontFamily: font.stack }}>The quick brown fox jumps over the lazy dog · 0123456789</Typography>
                  <Caption>Weights {font.weights} · {font.role}</Caption>
                  <MagicChip variant="basic" size="sm" chips={usedBy.map((theme) => ({ id: theme.id, label: theme.displayName }))} />
                </Stack>
              </MagicCard>
            );
          })}
        </Box>
      </Section>
      <Section title="Type scale" description="Each specimen uses the Typography variant named below it.">
        <Stack spacing={2}>
          {TYPE_STYLES.map((style) => (
            <MagicCard key={style.variant} appearance="outlined">
              <Typography variant={style.variant} sx={{ textTransform: style.variant === "button" || style.variant === "overline" ? undefined : "none" }}>{style.sample}</Typography>
              <Caption>Typography variant=&quot;{style.variant}&quot; · {style.label}</Caption>
            </MagicCard>
          ))}
        </Stack>
      </Section>
      <Section title="Inline and content styles">
        <MagicCard appearance="outlined">
          <Stack spacing={2}>
            <Typography variant="body1">Read the <Link href={showcaseHref("/components")} onClick={(event) => { event.preventDefault(); navigate("/components"); }}>component guidelines</Link> before adding a new pattern.</Typography>
            <Box component="code" sx={{ display: "block", p: 2, borderRadius: 2, bgcolor: "action.hover" }}>createMagicMuiTheme(&quot;azure-blue&quot;)</Box>
            <Box component="blockquote" sx={{ m: 0, pl: 2, borderLeft: 4, borderColor: "primary.main" }}><Typography variant="body1">Consistency makes complex products feel understandable.</Typography></Box>
            <Box component="ul" sx={{ m: 0, pl: 3 }}><li>Use semantic variants.</li><li>Keep line lengths comfortable.</li><li>Preserve clear content hierarchy.</li></Box>
          </Stack>
        </MagicCard>
      </Section>
    </>
  );
}
