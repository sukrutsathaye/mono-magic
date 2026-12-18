import { useMemo, useState } from "react";
import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { MagicChip, MagicTextInput } from "../src";
import { ShowcaseShell } from "./ShowcaseShell";
import { ComponentDetail } from "./ComponentDetail";
import { EmptyState, PageHeader, Section } from "./primitives";
import { showcaseHref, useShowcaseNavigation } from "./navigation";
import { describeComponent } from "./descriptions";
import { SHOWCASE_ENTRIES, SHOWCASE_EXAMPLE_COUNT, TIER_ORDER, type ShowcaseEntry } from "./stories";

/** The components page: the grid, or one component's detail when a component is selected. */
export function ComponentsPage() {
  const { componentId } = useShowcaseNavigation();
  const entry = componentId ? SHOWCASE_ENTRIES.find((item) => item.id === componentId) : undefined;
  return <ShowcaseShell>{entry ? <ComponentDetail entry={entry} /> : <ComponentsGrid />}</ShowcaseShell>;
}

/**
 * Returns whether a component matches a search query.
 *
 * @param entry - The catalog entry.
 * @param query - The user's search text.
 * @returns True when the name (with or without `Magic`), tier or a story name matches.
 */
export function matchesEntry(entry: ShowcaseEntry, query: string) {
  const normalized = query.trim().toLowerCase().replace(/^magic/, "");
  if (!normalized) return true;
  return [entry.name.replace(/^Magic/, ""), entry.tier, ...entry.stories.map((story) => story.name)]
    .some((text) => text.toLowerCase().includes(normalized));
}

function ComponentsGrid() {
  const [query, setQuery] = useState("");
  const visible = useMemo(() => SHOWCASE_ENTRIES.filter((entry) => matchesEntry(entry, query)), [query]);

  return (
    <>
      <PageHeader
        eyebrow={`COMPONENTS · ${SHOWCASE_ENTRIES.length} COMPONENTS · ${SHOWCASE_EXAMPLE_COUNT} LIVE EXAMPLES`}
        title="Every component, live"
        description="Each card opens the component with every example from its Storybook stories, rendered live in the active theme, with the code to reproduce it."
      />
      <Box sx={{ maxWidth: 420, mb: 4 }}>
        <MagicTextInput type="search" ariaLabel="Search components" placeholder="Search components or examples" value={query} onChange={setQuery} />
        <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 1 }}>{visible.length} of {SHOWCASE_ENTRIES.length} components</Typography>
      </Box>
      {visible.length === 0 ? <EmptyState title="No matching components" detail={`Nothing matches “${query}”. Try “button”, “field”, or “table”.`} /> : null}
      {TIER_ORDER.map((tier) => {
        const items = visible.filter((entry) => entry.tier === tier);
        if (items.length === 0) return null;
        return (
          <Section key={tier} title={tier} description={`${items.length} components`}>
            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))", xl: "repeat(3, minmax(0, 1fr))" }, gap: 2 }}>
              {items.map((entry) => <ComponentCard key={entry.id} entry={entry} />)}
            </Box>
          </Section>
        );
      })}
    </>
  );
}

function ComponentCard({ entry }: { entry: ShowcaseEntry }) {
  const { navigate } = useShowcaseNavigation();
  return (
    <ButtonBase
      component="a"
      href={showcaseHref("/components", entry.id)}
      onClick={(event) => { event.preventDefault(); navigate("/components", entry.id); }}
      sx={{ display: "block", textAlign: "left", p: 2.5, border: 1, borderColor: "divider", borderRadius: 3, bgcolor: "background.paper", transition: "border-color 120ms, box-shadow 120ms", "&:hover, &:focus-visible": { borderColor: "primary.main", boxShadow: 2 } }}
    >
      <Stack direction="row" spacing={1} sx={{ justifyContent: "space-between", alignItems: "flex-start", mb: 1 }}>
        <Typography variant="subtitle1" component="h3" sx={{ fontWeight: 700, fontFamily: "monospace" }}>{entry.name}</Typography>
        <MagicChip size="xs" chips={[{ id: "count", label: `${entry.stories.length} examples` }]} />
      </Stack>
      <Typography variant="body2" color="text.secondary">{describeComponent(entry.name)}</Typography>
    </ButtonBase>
  );
}
