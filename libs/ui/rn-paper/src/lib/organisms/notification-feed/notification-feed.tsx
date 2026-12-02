import type { MagicNotificationFeedProps } from '@mono-magic/atomic-design-interfaces';
import { View } from 'react-native';
import { Text } from 'react-native-paper';

/** React Native Paper v5 implementation of `MagicNotificationFeed`. */
export function MagicNotificationFeed({ label = 'MagicNotificationFeed', disabled = false, testId }: MagicNotificationFeedProps) {
  return (
    <View testID={testId} accessibilityState={{ disabled }}>
      <Text>{label}</Text>
    </View>
  );
}
