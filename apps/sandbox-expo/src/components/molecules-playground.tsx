import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  MagicAlert,
  MagicAvatar,
  MagicCard,
  MagicRating,
  MagicSearchBar,
  useMagicPaperColors,
} from '@mono-magic/rn-paper';

/**
 * Interactive kitchen-sink playground showcasing `@mono-magic/rn-paper` Molecules.
 */
export function MoleculesPlayground() {
  const colors = useMagicPaperColors();
  const [query, setQuery] = useState('');
  const [rating, setRating] = useState(4);
  const [alertVisible, setAlertVisible] = useState(true);

  return (
    <ScrollView
      contentContainerStyle={[
        styles.container,
        { backgroundColor: colors.theme.colors.background },
      ]}
      testID="molecules-playground"
    >
      <Text style={[styles.heading, { color: colors.theme.colors.onBackground }]}>
        Molecules Playground (@mono-magic/rn-paper)
      </Text>

      <MagicSearchBar
        query={query}
        placeholder="Search molecules..."
        onQueryChange={setQuery}
      />

      {alertVisible ? (
        <MagicAlert
          severity="info"
          title="Expo Router Active"
          message="File-based tabs under src/app/(tabs)/ are powered by @mm/expo:app."
          dismissible
          onDismiss={() => setAlertVisible(false)}
        />
      ) : null}

      <MagicCard
        title="Material 3 Card"
        subtitle={query ? `Filter: ${query}` : 'Composing MagicAvatar & MagicRating'}
        appearance="outlined"
      >
        <View style={styles.cardBody}>
          <View style={styles.row}>
            <MagicAvatar name="Sukrut Sathaye" status="online" />
            <Text style={{ color: colors.theme.colors.onSurface }}>
              Rating: {rating}/5
            </Text>
          </View>
          <MagicRating value={rating} max={5} onChange={setRating} />
        </View>
      </MagicCard>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    gap: 20,
  },
  heading: {
    fontSize: 22,
    fontWeight: '700',
  },
  cardBody: {
    gap: 12,
    paddingTop: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
});
