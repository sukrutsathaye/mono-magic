import type { ReactNode } from "react";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { MagicButton, MagicCard, MagicIcon } from "../src";

export function PageHeader({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return (
    <Stack spacing={1.5} sx={{ mb: 5 }}>
      <Typography variant="overline" color="primary" sx={{ fontWeight: 700 }}>{eyebrow}</Typography>
      <Typography variant="h3" component="h1" sx={{ fontWeight: 700, letterSpacing: "-0.025em" }}>{title}</Typography>
      <Typography variant="body1" color="text.secondary" sx={{ maxWidth: "72ch" }}>{description}</Typography>
    </Stack>
  );
}

export function Caption({ children }: { children: ReactNode }) {
  return <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 1, overflowWrap: "anywhere" }}>{children}</Typography>;
}

export function Specimen({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Box sx={{ minWidth: 0 }}>
      <Box sx={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 1, minHeight: 40 }}>{children}</Box>
      <Caption>{label}</Caption>
    </Box>
  );
}

export function Section({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <Box component="section" sx={{ mb: 6 }}>
      <Typography variant="h5" component="h2" sx={{ fontWeight: 700 }}>{title}</Typography>
      {description ? <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 2 }}>{description}</Typography> : null}
      <Box sx={{ mt: 2 }}>{children}</Box>
    </Box>
  );
}

export function EmptyState({ title, detail }: { title: string; detail: string }) {
  return (
    <MagicCard appearance="outlined">
      <Stack spacing={2} sx={{ alignItems: "center", textAlign: "center", py: 3 }}>
        <MagicIcon icon="search_off" size="xl" color="neutral" />
        <Typography variant="h6">{title}</Typography>
        <Typography variant="body2" color="text.secondary">{detail}</Typography>
      </Stack>
    </MagicCard>
  );
}

export function InlineLinkAction({ href, label }: { href: string; label: string }) {
  return <MagicButton href={href} label={label} variant="text" trailingIcon="arrow_forward" />;
}
