import type { MagicSidebarProps } from '@mono-magic/atomic-design-interfaces';
import { View } from 'react-native';
import { Text } from 'react-native-paper';

/** React Native Paper v5 implementation of `MagicSidebar`. */
export function MagicSidebar({ label = 'MagicSidebar', disabled = false, testId }: MagicSidebarProps) {
  return (
    <View testID={testId} accessibilityState={{ disabled }}>
      <Text>{label}</Text>
    </View>
  );
}
