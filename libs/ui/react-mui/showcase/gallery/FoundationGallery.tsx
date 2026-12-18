import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { MagicButton, MagicIcon, MagicMuiThemeProvider } from "../../src";
import { Specimen } from "../primitives";
import { ComponentSection, SpecimenGrid, WideSpecimen } from "./ComponentSection";
import { matchesComponent } from "./registry";

export function FoundationGallery({ query }: { query: string }) {
  const show = (name: string) => matchesComponent(name, query);
  return (
    <>
      {show("MagicMuiThemeProvider") ? <ComponentSection name="MagicMuiThemeProvider" tier="Foundation" description="Apply one of eleven Material 3 themes or a custom Magic theme; each sets color, typefaces, icon style, and corner rounding. These live previews prove the same components in light and dark modes." snippet={`<MagicMuiThemeProvider palette="azure-blue">\n  <App />\n</MagicMuiThemeProvider>`}>
        <SpecimenGrid>
          {(["azure-blue", "dark-theme"] as const).map((palette) => <WideSpecimen key={palette} label={`palette="${palette}"`}><MagicMuiThemeProvider palette={palette} withCssBaseline={false}><Box sx={{ p: 3, borderRadius: 3, bgcolor: "background.default", color: "text.primary", border: 1, borderColor: "divider" }}><Stack spacing={2}><Typography variant="h6">Northstar workspace</Typography><Typography variant="body2" color="text.secondary">Semantic roles adapt without changing component code.</Typography><Stack direction="row" spacing={1}><MagicButton label="Continue" /><MagicButton label="Details" variant="outlined" /></Stack></Stack></Box></MagicMuiThemeProvider></WideSpecimen>)}
        </SpecimenGrid>
      </ComponentSection> : null}

      {show("MagicIcon") ? <ComponentSection name="MagicIcon" tier="Foundation" description="Render Material Icons ligatures or custom React nodes with shared size tokens, semantic intents, and accessible labeling." snippet={`<MagicIcon icon="check_circle" color="success" size="lg" />\n<MagicIcon icon={<CustomMark />} ariaLabel="Northstar" ariaHidden={false} />`}>
        <SpecimenGrid>
          <Specimen label="ligature · accessible label"><MagicIcon icon="check_circle" color="success" size="lg" ariaLabel="Completed" /></Specimen>
          <Specimen label="decorative · primary"><MagicIcon icon="auto_awesome" color="primary" size="xl" /></Specimen>
          <Specimen label="custom React node"><MagicIcon icon={<Box component="span" aria-hidden="true">✦</Box>} color="tertiary" size="xl" ariaLabel="Northstar mark" /></Specimen>
          <WideSpecimen label="all semantic intents"><Stack direction="row" spacing={2} sx={{ flexWrap: "wrap" }} useFlexGap>{(["primary", "secondary", "tertiary", "success", "warning", "error", "neutral"] as const).map((color) => <MagicIcon key={color} icon="check_circle" color={color} size="lg" ariaLabel={color} />)}</Stack></WideSpecimen>
        </SpecimenGrid>
      </ComponentSection> : null}
    </>
  );
}
