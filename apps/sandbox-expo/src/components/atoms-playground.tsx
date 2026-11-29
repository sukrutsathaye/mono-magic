import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  MagicBadge,
  MagicButton,
  MagicCheckBox,
  MagicChip,
  MagicProgressIndicator,
  MagicSlideToggle,
  MagicTextInput,
  useMagicPaperColors,
} from '@mono-magic/rn-paper';

/**
 * Interactive kitchen-sink playground showcasing `@mono-magic/rn-paper` Atoms.
 */
export function AtomsPlayground() {
  const colors = useMagicPaperColors();
  const [tapCount, setTapCount] = useState(0);
  const [checked, setChecked] = useState(true);
  const [enabled, setEnabled] = useState(false);
  const [selectedChip, setSelectedChip] = useState(false);
  const [textValue, setTextValue] = useState('');

  return (
    <ScrollView
      contentContainerStyle={[
        styles.container,
        { backgroundColor: colors.theme.colors.background },
      ]}
      testID="atoms-playground"
    >
      <Text style={[styles.heading, { color: colors.theme.colors.onBackground }]}>
        Atoms Playground (@mono-magic/rn-paper)
      </Text>

      <View style={styles.section}>
        <Text style={[styles.label, { color: colors.theme.colors.onSurface }]}>
          Buttons &amp; Badges ({tapCount} taps)
        </Text>
        <View style={styles.row}>
          <MagicButton
            label="Primary Action"
            leadingIcon="touch_app"
            variant="filled"
            color="primary"
            onClick={() => setTapCount((count) => count + 1)}
            testId="atoms-increment-btn"
          />
          <MagicButton
            label="Reset"
            leadingIcon="restart_alt"
            variant="outlined"
            color="secondary"
            onClick={() => setTapCount(0)}
            testId="atoms-reset-btn"
          />
          <MagicBadge content={tapCount} color="primary" />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={[styles.label, { color: colors.theme.colors.onSurface }]}>
          Selection &amp; Toggles
        </Text>
        <MagicCheckBox
          label="Enable Material 3 Tokens"
          checked={checked}
          onChange={setChecked}
        />
        <MagicSlideToggle
          label={enabled ? 'Live Telemetry: ON' : 'Live Telemetry: OFF'}
          checked={enabled}
          onChange={setEnabled}
        />
        <MagicChip
          variant="selectable"
          chips={[
            {
              id: 'filter',
              label: selectedChip ? 'Selected Chip' : 'Filter Chip',
              leadingIcon: 'filter_list',
              selected: selectedChip,
            },
          ]}
          onSelectionChange={(ids) => setSelectedChip(ids.includes('filter'))}
        />
      </View>

      <View style={styles.section}>
        <Text style={[styles.label, { color: colors.theme.colors.onSurface }]}>
          Text Input &amp; Progress
        </Text>
        <MagicTextInput
          placeholder="Type something..."
          value={textValue}
          onChange={setTextValue}
        />
        <MagicProgressIndicator
          mode="determinate"
          value={Math.min(100, 25 + tapCount * 15)}
          color="primary"
        />
      </View>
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
  section: {
    gap: 12,
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 12,
  },
});
