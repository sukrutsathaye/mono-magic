import { Component, useMemo, useState, type ErrorInfo, type ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';
import { MagicButton, MagicTextInput, useMagicPaperColors } from '../src';
import { describeComponent } from './descriptions';
import { Caption, Card, PageHeader, Section } from './primitives';
import { SHOWCASE_ENTRIES, SHOWCASE_EXAMPLE_COUNT, TIER_ORDER, type ShowcaseEntry, type ShowcaseStory } from './stories';

/**
 * Returns whether a component matches a search query.
 *
 * @param entry - The catalog entry.
 * @param query - The user's search text.
 * @returns True when the name (with or without `Magic`), tier or a story name matches.
 */
export function matchesEntry(entry: ShowcaseEntry, query: string): boolean {
  const normalized = query.trim().toLowerCase().replace(/^magic/, '');
  if (!normalized) return true;
  return [entry.name.replace(/^Magic/, ''), entry.tier, ...entry.stories.map((story) => story.name)].some((text) =>
    text.toLowerCase().includes(normalized),
  );
}

/** The components grid, grouped by Atomic Design tier, with search. */
export function ComponentsGrid({ open }: { open: (id: string) => void }) {
  const [query, setQuery] = useState('');
  const { colors } = useMagicPaperColors();
  const visible = useMemo(() => SHOWCASE_ENTRIES.filter((entry) => matchesEntry(entry, query)), [query]);
  return (
    <>
      <PageHeader
        eyebrow={`COMPONENTS · ${SHOWCASE_ENTRIES.length} COMPONENTS · ${SHOWCASE_EXAMPLE_COUNT} LIVE EXAMPLES`}
        title="Every component, live"
        description="Each card opens the component with every example from its Storybook stories, rendered live in the active theme, with the code to reproduce it."
      />
      <View style={{ maxWidth: 420, marginBottom: 28 }}>
        <MagicTextInput type="search" ariaLabel="Search components" placeholder="Search components or examples" value={query} onChange={setQuery} />
        <Caption>{visible.length} of {SHOWCASE_ENTRIES.length} components</Caption>
      </View>
      {visible.length === 0 ? <Card><Text style={{ color: colors.onSurface }}>No matching components. Try “button”, “field”, or “table”.</Text></Card> : null}
      {TIER_ORDER.map((tier) => {
        const items = visible.filter((entry) => entry.tier === tier);
        if (items.length === 0) return null;
        return (
          <Section key={tier} title={tier} description={`${items.length} components`}>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16 }}>
              {items.map((entry) => <ComponentCard key={entry.id} entry={entry} open={open} />)}
            </View>
          </Section>
        );
      })}
    </>
  );
}

function ComponentCard({ entry, open }: { entry: ShowcaseEntry; open: (id: string) => void }) {
  const { colors, theme } = useMagicPaperColors();
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={`${entry.name}, ${entry.stories.length} examples`}
      onPress={() => open(entry.id)}
      style={(state) => {
        const { hovered, focused } = state as typeof state & { hovered?: boolean; focused?: boolean };
        return {
        flexGrow: 1,
        flexBasis: 300,
        padding: 20,
        borderWidth: 1,
        borderColor: hovered || focused ? colors.primary : colors.outlineVariant,
        borderRadius: theme.roundness * 2,
        backgroundColor: colors.surface,
        gap: 8,
        };
      }}
    >
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
        <Text style={{ fontFamily: 'monospace', fontSize: 16, fontWeight: '700', color: colors.onSurface }}>{entry.name}</Text>
        <Text style={{ fontSize: 12, color: colors.onSurfaceVariant }}>{entry.stories.length} examples</Text>
      </View>
      <Text style={{ color: colors.onSurfaceVariant }}>{describeComponent(entry.name)}</Text>
    </Pressable>
  );
}

/** A component's detail page: every story rendered live, each with its code. */
export function ComponentDetail({ entry, back }: { entry: ShowcaseEntry; back: () => void }) {
  const { colors } = useMagicPaperColors();
  return (
    <>
      <View style={{ alignItems: 'flex-start', marginBottom: 12 }}>
        <MagicButton label="All components" leadingIcon="arrow_back" variant="text" size="sm" onPress={back} />
      </View>
      <Text accessibilityRole="header" style={{ fontFamily: 'monospace', fontSize: 40, fontWeight: '700', color: colors.onSurface }}>{entry.name}</Text>
      <Caption>{entry.tier} · {entry.stories.length} examples</Caption>
      <Text style={{ color: colors.onSurfaceVariant, fontSize: 16, marginTop: 8, marginBottom: 28 }}>{describeComponent(entry.name)}</Text>
      <View style={{ gap: 24 }}>
        {entry.stories.map((story) => <StoryCard key={story.id} story={story} />)}
      </View>
    </>
  );
}

function StoryCard({ story }: { story: ShowcaseStory }) {
  const [showCode, setShowCode] = useState(false);
  const { colors, theme } = useMagicPaperColors();
  const { Story } = story;
  return (
    <View nativeID={story.id} style={{ borderWidth: 1, borderColor: colors.outlineVariant, borderRadius: theme.roundness * 2, backgroundColor: colors.surface, overflow: 'hidden' }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.outlineVariant }}>
        <Text accessibilityRole="header" style={{ fontSize: 16, fontWeight: '600', color: colors.onSurface }}>{story.name}</Text>
        <MagicButton label={showCode ? 'Hide code' : 'Show code'} leadingIcon="code" variant="text" size="sm" onPress={() => setShowCode((value) => !value)} />
      </View>
      <View style={{ padding: 20, minHeight: 96, position: 'relative' }}>
        <StoryBoundary name={story.name}>
          <Story {...story.overrides} />
        </StoryBoundary>
      </View>
      {showCode ? (
        <View style={{ borderTopWidth: 1, borderTopColor: colors.outlineVariant, backgroundColor: colors.surfaceVariant, padding: 20 }}>
          <Text selectable style={{ fontFamily: 'monospace', fontSize: 13, lineHeight: 20, color: colors.onSurfaceVariant }}>{story.snippet}</Text>
        </View>
      ) : null}
    </View>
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
      return <Text accessibilityRole="alert" style={{ color: '#b3261e' }}>This example failed to render: {this.state.error.message}</Text>;
    }
    return this.props.children;
  }
}
