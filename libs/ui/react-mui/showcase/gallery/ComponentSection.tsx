import { useState, type ReactNode } from "react";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { MagicButton, MagicChip } from "../../src";
import { Caption } from "../primitives";
import { componentId, type ComponentTier } from "./registry";

export function SpecimenGrid({ children }: { children: ReactNode }) {
  return <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))", xl: "repeat(3, minmax(0, 1fr))" }, gap: 3, alignItems: "start" }}>{children}</Box>;
}

export function WideSpecimen({ label, children }: { label: string; children: ReactNode }) {
  return <Box sx={{ minWidth: 0 }}><Box sx={{ minWidth: 0 }}>{children}</Box><Caption>{label}</Caption></Box>;
}

function CodeSnippet({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };
  return (
    <Box component="details" sx={{ mt: 3, pt: 2, borderTop: 1, borderColor: "divider" }}>
      <Box component="summary" sx={{ cursor: "pointer" }}><Typography variant="subtitle2" component="span">Usage example</Typography></Box>
      <Box sx={{ position: "relative", mt: 2 }}>
        <Box component="pre" sx={{ m: 0, p: 2, pr: 8, overflowX: "auto", borderRadius: 2, bgcolor: "action.hover", color: "text.primary" }}><Box component="code">{code}</Box></Box>
        <Box sx={{ position: "absolute", top: 8, right: 8 }}><MagicButton kind="icon" size="sm" variant="text" leadingIcon={copied ? "check" : "content_copy"} ariaLabel={copied ? "Usage copied" : "Copy usage example"} onClick={() => void copy()} /></Box>
      </Box>
    </Box>
  );
}

export function ComponentSection({ name, tier, description, snippet, children }: { name: string; tier: ComponentTier; description: string; snippet: string; children: ReactNode }) {
  return (
    <Box component="section" id={componentId(name)} sx={{ scrollMarginTop: 15, mb: 4, p: { xs: 2, sm: 3 }, border: 1, borderColor: "divider", borderRadius: 4, bgcolor: "background.paper" }}>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ justifyContent: "space-between", alignItems: { sm: "flex-start" }, mb: 1 }}>
        <Typography variant="h5" component="h2" sx={{ fontWeight: 700 }}>{name}</Typography>
        <MagicChip size="xs" chips={[{ id: tier, label: tier }]} />
      </Stack>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3, maxWidth: "76ch" }}>{description}</Typography>
      {children}
      <CodeSnippet code={snippet} />
    </Box>
  );
}
