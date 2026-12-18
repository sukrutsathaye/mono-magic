import { useMemo, useState } from "react";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { MagicButton, MagicTextInput } from "../src";
import { ShowcaseShell } from "./ShowcaseShell";
import { EmptyState, PageHeader } from "./primitives";
import { AtomGallery } from "./gallery/AtomGallery";
import { FoundationGallery } from "./gallery/FoundationGallery";
import { MoleculeGallery } from "./gallery/MoleculeGallery";
import { OrganismGallery } from "./gallery/OrganismGallery";
import { COMPONENT_REGISTRY, componentId, matchesComponent } from "./gallery/registry";

export function ComponentsPage() {
  return <ShowcaseShell><ComponentsContent /></ShowcaseShell>;
}

function ComponentsContent() {
  const [query, setQuery] = useState("");
  const visible = useMemo(() => COMPONENT_REGISTRY.filter((item) => matchesComponent(item.name, query)), [query]);
  const scrollTo = (name: string) => {
    document.getElementById(componentId(name))?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      <PageHeader eyebrow={`COMPONENT GALLERY · ${COMPONENT_REGISTRY.length} EXPORTS`} title="Every component, live" description="Search the complete library, inspect variants and states, copy usage, and exercise real interactions in the active palette." />
      <Box sx={{ display: "flex", flexDirection: { xs: "column", lg: "row" }, gap: 4, alignItems: "flex-start" }}>
        <Box component="aside" aria-label="Component index" sx={{ flex: { lg: "0 0 22%" }, width: { xs: "100%", lg: "auto" }, position: { lg: "sticky" }, top: { lg: 112 }, maxHeight: { lg: "calc(100vh - 136px)" }, overflowY: { lg: "auto" }, p: 2, border: 1, borderColor: "divider", borderRadius: 3, bgcolor: "background.paper" }}>
          <MagicTextInput type="search" ariaLabel="Filter components" placeholder="Filter components" value={query} onChange={setQuery} size="sm" />
          <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 1, mb: 2 }}>{visible.length} of {COMPONENT_REGISTRY.length} exports</Typography>
          <Stack spacing={0.5}>
            {visible.map((item) => <MagicButton key={item.name} label={item.name} variant="text" color="neutral" size="sm" fullWidth onClick={() => scrollTo(item.name)} sx={{ justifyContent: "flex-start", fontFamily: "monospace" }} />)}
          </Stack>
        </Box>
        <Box sx={{ flex: 1, minWidth: 0, width: "100%" }}>
          {visible.length === 0 ? <EmptyState title="No matching components" detail={`No export matches “${query}”. Try “button”, “field”, or “table”.`} /> : null}
          <FoundationGallery query={query} />
          <AtomGallery query={query} />
          <MoleculeGallery query={query} />
          <OrganismGallery query={query} />
        </Box>
      </Box>
    </>
  );
}
