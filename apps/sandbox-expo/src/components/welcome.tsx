import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

/**
 * Props for the `SandboxExpoWelcome` presentation component.
 */
export interface SandboxExpoWelcomeProps {
  /** Application title displayed in the hero banner. */
  readonly title?: string;
}

/**
 * Pure presentation banner rendered on the home route of `sandbox-expo`.
 */
export function SandboxExpoWelcome({
  title = 'Mono Magic Expo Sandbox',
}: SandboxExpoWelcomeProps) {
  return (
    <View style={styles.container} accessibilityRole="header">
      <Text variant="headlineMedium">{title}</Text>
      <Text variant="bodyMedium">
        Powered by Expo SDK 56, expo-router file-based navigation, and @mono-magic/rn-paper.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 8,
  },
});
