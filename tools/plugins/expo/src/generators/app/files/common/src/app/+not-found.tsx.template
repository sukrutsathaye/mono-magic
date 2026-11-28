import { Link, Stack } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

/**
 * Fallback 404 route rendered by `expo-router` when an unmatched deep link is opened.
 */
export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Page Not Found' }} />
      <View style={styles.container}>
        <Text variant="headlineSmall">This screen does not exist.</Text>
        <Link href="/" style={styles.link}>
          <Text variant="labelLarge">Return to home screen</Text>
        </Link>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 12,
  },
  link: {
    marginTop: 8,
    paddingVertical: 8,
  },
});
