import type { MagicAuthFormProps } from '@mono-magic/atomic-design-interfaces';
import { View } from 'react-native';
import { Text } from 'react-native-paper';

/** React Native Paper v5 implementation of `MagicAuthForm`. */
export function MagicAuthForm({ label = 'MagicAuthForm', disabled = false, testId }: MagicAuthFormProps) {
  return (
    <View testID={testId} accessibilityState={{ disabled }}>
      <Text>{label}</Text>
    </View>
  );
}
