import { ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  MAGIC_PAPER_PALETTE_OPTIONS,
  MagicCard,
  MagicChip,
  useMagicPaperColors,
} from '@mono-magic/rn-paper';
import { useSandboxTheme } from './theme-context';

/**
 * Theme switcher and token preview screen for `apps/sandbox-expo`.
 */
export function ThemeSettings() {
  const { palette, setPalette } = useSandboxTheme();
  const colors = useMagicPaperColors();

  return (
    <ScrollView
      contentContainerStyle={[
        styles.container,
        { backgroundColor: colors.theme.colors.background },
      ]}
      testID="theme-settings"
    >
      <Text style={[styles.heading, { color: colors.theme.colors.onBackground }]}>
        Theme &amp; Palette Settings
      </Text>
      <MagicCard
        title="Active Material 3 Palette"
        subtitle={`Current: ${palette} (${colors.theme.dark ? 'Dark' : 'Light'})`}
        appearance="outlined"
      >
        <View style={styles.chips} testID="palette-chips">
          <MagicChip
            variant="selectable"
            multiple={false}
            chips={MAGIC_PAPER_PALETTE_OPTIONS.map((option) => ({
              id: option.value,
              label: `${option.right} ${option.title}`,
              selected: palette === option.value,
            }))}
            onSelectionChange={(selectedIds) => {
              const next = selectedIds[0];
              if (next) {
                setPalette(next as typeof palette);
              }
            }}
          />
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
  // A plain column container: `MagicChip` wraps its own chips, but only when it
  // is width-constrained. Inside a `flexDirection: 'row'` parent it would grow to
  // fit every chip on one line (React Native defaults `flexShrink` to 0) and
  // overflow the card at phone width.
  chips: {
    paddingTop: 8,
  },
});
