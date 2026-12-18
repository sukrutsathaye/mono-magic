import { Component, useState, type ErrorInfo, type ReactNode } from "react";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { MagicButton, MagicChip } from "../src";
import { describeComponent } from "./descriptions";
import { showcaseHref, useShowcaseNavigation } from "./navigation";
import type { ShowcaseEntry, ShowcaseStory } from "./stories";

/** A component's detail page: every story rendered live, each with its code. */
export function ComponentDetail({ entry }: { entry: ShowcaseEntry }) {
  const { navigate } = useShowcaseNavigation();
  return (
    <>
      <MagicButton
        href={showcaseHref("/components")}
        label="All components"
        leadingIcon="arrow_back"
        variant="text"
        size="sm"
        onClick={(event) => { event.preventDefault(); navigate("/components"); }}
        sx={{ mb: 2 }}
      />
      <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ alignItems: { sm: "center" }, mb: 1 }}>
        <Typography variant="h3" component="h1" sx={{ fontWeight: 700, fontFamily: "monospace", wordBreak: "break-word" }}>{entry.name}</Typography>
        <MagicChip size="sm" chips={[{ id: "tier", label: entry.tier }, { id: "count", label: `${entry.stories.length} examples` }]} />
      </Stack>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4, maxWidth: "70ch" }}>{describeComponent(entry.name)}</Typography>
      <Stack spacing={3}>
        {entry.stories.map((story) => <StoryCard key={story.id} story={story} />)}
      </Stack>
    </>
  );
}

function StoryCard({ story }: { story: ShowcaseStory }) {
  const [showCode, setShowCode] = useState(false);
  const { Story } = story;
  return (
    <Box component="section" id={story.id} aria-labelledby={`${story.id}-title`} sx={{ border: 1, borderColor: "divider", borderRadius: 4, bgcolor: "background.paper", overflow: "hidden" }}>
      <Stack direction="row" sx={{ px: 2.5, py: 1.5, alignItems: "center", justifyContent: "space-between", borderBottom: 1, borderColor: "divider" }}>
        <Typography id={`${story.id}-title`} variant="subtitle1" component="h2" sx={{ fontWeight: 600 }}>{story.name}</Typography>
        <MagicButton
          label={showCode ? "Hide code" : "Show code"}
          leadingIcon="code"
          variant="text"
          size="sm"
          onClick={() => setShowCode((value) => !value)}
        />
      </Stack>
      {/* The transform makes fixed-position overlays (toasts) position inside the stage. */}
      <Box sx={{ p: { xs: 2, sm: 3 }, minWidth: 0, minHeight: 96, overflowX: "auto", position: "relative", transform: "translateZ(0)" }}>
        <StoryBoundary name={story.name}>
          <Story {...story.overrides} />
        </StoryBoundary>
      </Box>
      {showCode ? <CodeBlock code={story.snippet} /> : null}
    </Box>
  );
}

function CodeBlock({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };
  return (
    <Box sx={{ position: "relative", borderTop: 1, borderColor: "divider", bgcolor: "action.hover" }}>
      <Box component="pre" sx={{ m: 0, p: 2.5, pr: 8, overflowX: "auto", fontSize: 13 }}><Box component="code">{code}</Box></Box>
      <Box sx={{ position: "absolute", top: 8, right: 8 }}>
        <MagicButton kind="icon" size="sm" variant="text" leadingIcon={copied ? "check" : "content_copy"} ariaLabel={copied ? "Code copied" : "Copy code"} onClick={() => void copy()} />
      </Box>
    </Box>
  );
}

interface StoryBoundaryState { error: Error | null }

/** Keeps one failing example from blanking the whole detail page. */
class StoryBoundary extends Component<{ name: string; children: ReactNode }, StoryBoundaryState> {
  override state: StoryBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): StoryBoundaryState {
    return { error };
  }

  override componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(`Showcase example "${this.props.name}" failed to render`, error, info.componentStack);
  }

  override render() {
    if (this.state.error) {
      return <Typography role="alert" color="error">This example failed to render: {this.state.error.message}</Typography>;
    }
    return this.props.children;
  }
}
