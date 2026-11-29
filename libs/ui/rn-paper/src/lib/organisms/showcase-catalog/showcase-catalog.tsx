import type { MagicShowcaseCatalogProps } from '@mono-magic/atomic-design-interfaces';
import { View } from 'react-native';
import { Text } from 'react-native-paper';

/** React Native Paper v5 implementation of `MagicShowcaseCatalog`. */
export function MagicShowcaseCatalog({ label = 'MagicShowcaseCatalog', disabled = false, testId }: MagicShowcaseCatalogProps) {
  return (
    <View testID={testId} accessibilityState={{ disabled }}>
      <Text>{label}</Text>
    </View>
  );
}
