import { useMemo, useState, type ComponentType } from 'react';
import { ScrollView, Text, View } from 'react-native';
import * as library from '../src';
import { MagicButton, MagicTextInput } from '../src';
import { SHOWCASE_CATALOG, type GalleryEntry } from './catalog';
import { Caption, Card, Section } from './primitives';

function ComponentExample({ entry, label, props }: { entry: GalleryEntry; label: string; props: Record<string, unknown> }) {
  const [revision, setRevision] = useState(0);
  const Component = library[entry.name as keyof typeof library] as ComponentType<any>;
  const children = entry.name === 'MagicFormField'
    ? <MagicTextInput placeholder="atlas-team" ariaLabel="Workspace slug" />
    : undefined;
  return (
    <Card>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
        <Text style={{ fontSize: 13, fontWeight: '600' }}>{label}</Text>
        <MagicButton label="Reset" variant="text" size="xs" onPress={() => setRevision((value) => value + 1)} />
      </View>
      <View style={{ minHeight: 88, justifyContent: 'center', paddingVertical: 16 }}>
        <Component key={revision} {...props}>{children}</Component>
      </View>
      <Text style={{ fontFamily: 'monospace', fontSize: 11, lineHeight: 17 }}>{`<${entry.name} ${Object.keys(props).slice(0, 4).join(' … ')} />`}</Text>
    </Card>
  );
}

export function Gallery() {
  const [query, setQuery] = useState('');
  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase().replace(/^magic/, '');
    return SHOWCASE_CATALOG.filter((entry) => !normalized || entry.name.toLowerCase().replace(/^magic/, '').includes(normalized));
  }, [query]);
  return (
    <View style={{ flexDirection: 'row', gap: 24, alignItems: 'flex-start', flexWrap: 'wrap' }}>
      <View style={{ width: 250, maxWidth: '100%', flexGrow: 1 }}>
        <MagicTextInput type="search" ariaLabel="Filter components" placeholder="Filter components" value={query} onChange={setQuery} />
        <Caption>{filtered.length} of {SHOWCASE_CATALOG.length} visual components</Caption>
        <ScrollView style={{ maxHeight: 560, marginTop: 12 }}>
          {filtered.map((entry) => <MagicButton key={entry.name} label={entry.name} variant="text" color="neutral" size="sm" onPress={() => { if (typeof document !== 'undefined') document.getElementById(`component-${entry.name}`)?.scrollIntoView({ behavior: 'smooth' }); }} />)}
        </ScrollView>
      </View>
      <View style={{ flexGrow: 1, flexBasis: 500, minWidth: 0 }}>
        {filtered.map((entry) => (
          <View key={entry.name} nativeID={`component-${entry.name}`}>
            <Section title={entry.name} description={`${entry.tier} · ${entry.description}`}>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16 }}>
                {entry.examples.map((example) => <View key={example.label} style={{ flexGrow: 1, flexBasis: 300, maxWidth: '100%' }}><ComponentExample entry={entry} label={example.label} props={example.props} /></View>)}
              </View>
            </Section>
          </View>
        ))}
        {!filtered.length ? <Card><Text>No matching components. Try “button”, “field”, or “table”.</Text></Card> : null}
      </View>
    </View>
  );
}
