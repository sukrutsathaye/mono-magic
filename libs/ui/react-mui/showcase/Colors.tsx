import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { useTheme } from "@mui/material/styles";
import { resolveMagicIntentColors } from "../src";
import type { ColorIntent } from "@mono-magic/atomic-design-interfaces";
import { ShowcaseShell } from "./ShowcaseShell";
import { Caption, PageHeader, Section } from "./primitives";

const INTENTS: readonly ColorIntent[] = ["primary", "secondary", "tertiary", "success", "warning", "error", "neutral"];

export function ColorsPage() {
  return <ShowcaseShell><ColorsContent /></ShowcaseShell>;
}

function Swatch({ token, role, background, foreground }: { token: string; role: string; background: string; foreground: string }) {
  const theme = useTheme();
  return (
    <Box>
      <Box sx={{ minHeight: 112, p: 2, display: "flex", alignItems: "flex-end", border: 1, borderColor: "divider", borderRadius: 3, bgcolor: background, color: foreground }}>
        <Typography variant="subtitle2" sx={{ color: "inherit", fontWeight: 700 }}>{role}</Typography>
      </Box>
      <Caption><Box component="span" sx={{ fontFamily: "monospace", color: theme.palette.text.primary }}>{token}</Box><br />{role}</Caption>
    </Box>
  );
}

function ColorsContent() {
  const theme = useTheme();
  return (
    <>
      <PageHeader eyebrow="FOUNDATIONS · COLOR" title="Semantic roles, not raw values" description="Every swatch names the theme path to use. Main and container colors are paired with their intended foreground so contrast is visible in the active palette." />
      <Section title="Color intents" description="Primary, secondary, tertiary, feedback, and neutral roles each include a solid and tonal container pair.">
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "repeat(2, minmax(0, 1fr))", sm: "repeat(3, minmax(0, 1fr))", lg: "repeat(4, minmax(0, 1fr))" }, gap: 2 }}>
          {INTENTS.flatMap((intent) => {
            const color = resolveMagicIntentColors(theme, intent);
            return [
              <Swatch key={`${intent}-main`} token={`palette.${intent}.main`} role={`${intent} action`} background={color.main} foreground={color.contrastText} />,
              <Swatch key={`${intent}-container`} token={`palette.magic.container.${intent}`} role={`${intent} tonal surface`} background={color.container} foreground={color.onContainer} />,
            ];
          })}
        </Box>
      </Section>
      <Section title="Surface and content" description="Use these roles for page surfaces, cards, secondary content, and outlines.">
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "repeat(2, minmax(0, 1fr))", md: "repeat(3, minmax(0, 1fr))" }, gap: 2 }}>
          <Swatch token="palette.background.default" role="Default page surface" background={theme.palette.background.default} foreground={theme.palette.text.primary} />
          <Swatch token="palette.background.paper" role="Card and dialog surface" background={theme.palette.background.paper} foreground={theme.palette.text.primary} />
          <Swatch token="palette.magic.surfaceContainerHighest" role="Highest-emphasis surface" background={theme.palette.magic.surfaceContainerHighest} foreground={theme.palette.magic.onSurface} />
          <Swatch token="palette.text.primary" role="Primary content on surface" background={theme.palette.magic.surface} foreground={theme.palette.text.primary} />
          <Swatch token="palette.text.secondary" role="Secondary content on surface" background={theme.palette.magic.surface} foreground={theme.palette.text.secondary} />
          <Swatch token="palette.magic.outline" role="Outline against surface" background={theme.palette.magic.outline} foreground={theme.palette.magic.surface} />
        </Box>
      </Section>
      <Section title="Action states" description="MUI derives hover, selected, disabled, and focus states from the active palette.">
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "repeat(2, minmax(0, 1fr))", md: "repeat(4, minmax(0, 1fr))" }, gap: 2 }}>
          {(["hover", "selected", "disabled", "focus"] as const).map((state) => <Swatch key={state} token={`palette.action.${state}`} role={`${state} state layer`} background={theme.palette.action[state]} foreground={theme.palette.text.primary} />)}
        </Box>
      </Section>
    </>
  );
}
