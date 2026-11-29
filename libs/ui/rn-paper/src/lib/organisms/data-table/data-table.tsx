import type { MagicDataTableProps } from '@mono-magic/atomic-design-interfaces';
import { View } from 'react-native';
import { Text } from 'react-native-paper';

/** React Native Paper v5 implementation of `MagicDataTable`. */
export function MagicDataTable({ label = 'MagicDataTable', disabled = false, testId }: MagicDataTableProps) {
  return (
    <View testID={testId} accessibilityState={{ disabled }}>
      <Text>{label}</Text>
    </View>
  );
}
