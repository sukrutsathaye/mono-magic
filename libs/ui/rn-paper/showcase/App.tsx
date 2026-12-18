import { useState } from 'react';
import { ScrollView, Text, useWindowDimensions, View } from 'react-native';
import {
  MAGIC_PAPER_PALETTE_OPTIONS,
  MAGIC_PAPER_SIZE_METRICS,
  MAGIC_PAPER_THEME_TOKENS,
  MagicButton,
  MagicCard,
  MagicIcon,
  MagicPaperProvider,
  MagicTextInput,
  useMagicPaperColors,
  type MagicPaperPaletteName,
} from '../src';
import type { AtomicSize, ColorIntent } from '@mono-magic/atomic-design-interfaces';
import { ComponentDetail, ComponentsGrid } from './Gallery';
import { useShowcaseLocation, type Page } from './navigation';
import { Caption, Card, PageHeader, Section } from './primitives';
import { SHOWCASE_ENTRIES, SHOWCASE_EXAMPLE_COUNT } from './stories';

const PAGES: { id: Page; label: string; icon: string }[] = [
  { id: 'overview', label: 'Overview', icon: 'dashboard' },
  { id: 'colors', label: 'Colors', icon: 'palette' },
  { id: 'typography', label: 'Typography', icon: 'text_fields' },
  { id: 'icons', label: 'Iconography', icon: 'interests' },
  { id: 'components', label: 'Components', icon: 'widgets' },
];
const INTENTS: ColorIntent[] = ['primary', 'secondary', 'tertiary', 'success', 'warning', 'error', 'neutral'];
const ICONS = ['add', 'arrow_back', 'arrow_forward', 'auto_awesome', 'check', 'check_circle', 'close', 'dark_mode', 'delete', 'edit', 'error', 'favorite', 'filter_list', 'home', 'info', 'light_mode', 'mail', 'menu', 'notifications', 'palette', 'person', 'search', 'settings', 'star', 'visibility', 'warning', 'widgets'];

function Overview({ select }: { select: (palette: MagicPaperPaletteName) => void }) {
  const { colors } = useMagicPaperColors();
  return <>
    <PageHeader eyebrow="MONO-MAGIC · REACT NATIVE PAPER" title="One Material language, natively composed." description="Explore every component live across web and native contracts. Every theme controls color, typefaces, icon style, and corner rounding without changing product code." />
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16, marginBottom: 32 }}>
      {[{ value: String(SHOWCASE_ENTRIES.length), label: 'Components' }, { value: String(SHOWCASE_EXAMPLE_COUNT), label: 'Live examples' }, { value: String(MAGIC_PAPER_PALETTE_OPTIONS.length), label: 'Themes' }].map((stat) => <View key={stat.label} style={{ flexGrow: 1, flexBasis: 180 }}><Card><Text style={{ color: colors.primary, fontSize: 30, fontWeight: '700' }}>{stat.value}</Text><Text style={{ color: colors.onSurface }}>{stat.label}</Text></Card></View>)}
    </View>
    <Section title="Themes with a point of view" description="Apply a theme to the entire showcase and inspect its color story and typography.">
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16 }}>
        {MAGIC_PAPER_PALETTE_OPTIONS.map((option) => {
          const tokens = MAGIC_PAPER_THEME_TOKENS[option.value];
          return <View key={option.value} style={{ flexGrow: 1, flexBasis: 280 }}><MagicCard title={option.title} subtitle={option.dark ? 'Dark theme' : 'Light theme'} content={tokens.description} appearance="outlined" actions={[{ id: 'apply', label: 'Apply theme', icon: 'swap_horiz' }]} onActionClick={() => select(option.value)}><Caption>{tokens.displayFontFamily.split(',')[0]} headings · {tokens.bodyFontFamily.split(',')[0]} body · {tokens.iconStyle} icons · {tokens.roundness}px corners</Caption></MagicCard></View>;
        })}
      </View>
    </Section>
  </>;
}

function Colors() {
  const { colors, resolveIntent } = useMagicPaperColors();
  return <><PageHeader eyebrow="FOUNDATIONS · COLOR" title="Semantic roles, not raw values" description="Solid actions and tonal surfaces are paired with their intended foreground in the active theme." /><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16 }}>{INTENTS.flatMap((intent) => { const tone = resolveIntent(intent); return [{ suffix: 'main', label: `${intent} action`, background: tone.main, foreground: tone.onMain }, { suffix: 'container', label: `${intent} tonal surface`, background: tone.container, foreground: tone.onContainer }].map((swatch) => <View key={`${intent}-${swatch.suffix}`} style={{ flexBasis: 160, flexGrow: 1 }}><View style={{ minHeight: 110, justifyContent: 'flex-end', padding: 16, backgroundColor: swatch.background, borderRadius: 12 }}><Text style={{ color: swatch.foreground, fontWeight: '700' }}>{swatch.label}</Text></View><Caption>{`resolveIntent('${intent}').${swatch.suffix === 'main' ? 'main' : 'container'}`}</Caption></View>); })}</View><Section title="Surface and content"><Card><Text style={{ color: colors.onSurface }}>Default surface and primary content</Text><Text style={{ color: colors.onSurfaceVariant }}>Secondary content uses onSurfaceVariant; outlines use outline and outlineVariant.</Text><Caption>theme.colors.surface · onSurface · onSurfaceVariant · outline</Caption></Card></Section></>;
}

function Typography({ palette }: { palette: MagicPaperPaletteName }) {
  const { colors } = useMagicPaperColors();
  const tokens = MAGIC_PAPER_THEME_TOKENS[palette];
  return <><PageHeader eyebrow="FOUNDATIONS · TYPOGRAPHY" title="Type that follows the theme" description="Heading and body stacks change with the active theme while product components retain the same hierarchy." /><Section title="Active pairing"><Card><Text style={{ color: colors.onSurface, fontFamily: tokens.displayFontFamily, fontSize: 34, fontWeight: '700' }}>{tokens.displayFontFamily.split(',')[0].replace(/"/g, '')}</Text><Caption>Display typeface · headings</Caption><Text style={{ color: colors.onSurface, fontFamily: tokens.bodyFontFamily, fontSize: 17, lineHeight: 27 }}>Body copy, labels, and controls share {tokens.bodyFontFamily.split(',')[0].replace(/"/g, '')} so forms and tables stay calm and legible.</Text><Caption>Body typeface · product content</Caption></Card></Section><Section title="Type scale">{[['Headline', 32, 'Design with clarity'], ['Title', 24, 'Workspace overview'], ['Body', 16, 'Magic keeps product interfaces consistent with reusable components and semantic tokens.'], ['Caption', 12, 'Updated twelve minutes ago by Maya Chen']].map(([label, size, sample]) => <Card key={String(label)}><Text style={{ color: colors.onSurface, fontSize: Number(size), lineHeight: Number(size) * 1.5 }}>{sample}</Text><Caption>{label} · {size}px specimen</Caption></Card>)}</Section></>;
}

function Icons() {
  const [query, setQuery] = useState('');
  const { colors } = useMagicPaperColors();
  const filtered = ICONS.filter((icon) => icon.includes(query.trim().toLowerCase()));
  return <><PageHeader eyebrow="FOUNDATIONS · ICONOGRAPHY" title="Material Icons, styled by the theme" description="Search the curated icon index. Web uses the active theme's filled, outlined, rounded, or sharp family; native uses the bundled Material glyph set." /><MagicTextInput type="search" ariaLabel="Search icons" placeholder="Search by icon name" value={query} onChange={setQuery} /><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 20 }}>{filtered.map((icon) => <View key={icon} style={{ flexBasis: 120, flexGrow: 1 }}><Card><View style={{ alignItems: 'center', gap: 8 }}><MagicIcon icon={icon} size={28} color={colors.primary} /><Text style={{ color: colors.onSurface, fontSize: 11 }}>{icon}</Text></View></Card></View>)}</View><Section title="Standard sizes"><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 20 }}>{(Object.keys(MAGIC_PAPER_SIZE_METRICS) as AtomicSize[]).map((size) => <View key={size}><MagicIcon icon="favorite" size={MAGIC_PAPER_SIZE_METRICS[size].iconSize} color={colors.primary} /><Caption>{size} · {MAGIC_PAPER_SIZE_METRICS[size].iconSize}px</Caption></View>)}</View></Section></>;
}

function Shell({ palette, setPalette }: { palette: MagicPaperPaletteName; setPalette: (palette: MagicPaperPaletteName) => void }) {
  const [{ page, componentId }, navigate] = useShowcaseLocation();
  const entry = componentId ? SHOWCASE_ENTRIES.find((item) => item.id === componentId) : undefined;
  const { colors, theme } = useMagicPaperColors();
  const width = useWindowDimensions().width;
  return <View style={{ backgroundColor: colors.background }}>
    <View style={{ padding: 16, borderBottomWidth: 1, borderBottomColor: colors.outlineVariant, backgroundColor: colors.surface, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}><View style={{ width: 40, height: 40, borderRadius: theme.roundness, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' }}><MagicIcon icon="auto_awesome" color={colors.onPrimary} size={24} /></View><View><Text style={{ fontSize: 20, fontWeight: '700', color: colors.onSurface }}>Magic</Text><Caption>React Native Paper · Material 3</Caption></View></View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>{MAGIC_PAPER_PALETTE_OPTIONS.map((option) => <MagicButton key={option.value} label={option.title} size="xs" variant={option.value === palette ? 'tonal' : 'text'} onPress={() => setPalette(option.value)} />)}</ScrollView>
    </View>
    <View style={{ flexDirection: width >= 900 ? 'row' : 'column', alignItems: 'flex-start' }}>
      <View style={{ width: width >= 900 ? 220 : '100%', padding: 16, borderRightWidth: width >= 900 ? 1 : 0, borderBottomWidth: width >= 900 ? 0 : 1, borderColor: colors.outlineVariant }}>{PAGES.map((item) => <MagicButton key={item.id} label={item.label} leadingIcon={item.icon} variant={page === item.id ? 'tonal' : 'text'} color={page === item.id ? 'primary' : 'neutral'} onPress={() => navigate(item.id)} />)}</View>
      <ScrollView style={{ flex: 1, width: '100%' }} contentContainerStyle={{ padding: width >= 600 ? 36 : 18, maxWidth: 1500 }}>
        {page === 'overview' ? <Overview select={setPalette} /> : null}
        {page === 'colors' ? <Colors /> : null}
        {page === 'typography' ? <Typography palette={palette} /> : null}
        {page === 'icons' ? <Icons /> : null}
        {page === 'components' ? (entry ? <ComponentDetail entry={entry} back={() => navigate('components')} /> : <ComponentsGrid open={(id) => navigate('components', id)} />) : null}
        <Caption>Standalone preview · No authentication or network actions · Not exported from the package</Caption>
      </ScrollView>
    </View>
  </View>;
}

export function App() {
  const [palette, setPalette] = useState<MagicPaperPaletteName>('azure-blue');
  return <MagicPaperProvider palette={palette}><Shell palette={palette} setPalette={setPalette} /></MagicPaperProvider>;
}
