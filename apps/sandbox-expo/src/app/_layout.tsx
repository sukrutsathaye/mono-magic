import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { SandboxThemeProvider } from '../components/theme-context';

/**
 * Root `expo-router` layout for `Mono Magic Expo Sandbox`, wrapping all file-based
 * routes in `SafeAreaProvider` and the reactive `SandboxThemeProvider` (`MagicPaperProvider`).
 */
export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <SandboxThemeProvider>
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="+not-found" options={{ title: 'Not Found' }} />
        </Stack>
        <StatusBar style="auto" />
      </SandboxThemeProvider>
    </SafeAreaProvider>
  );
}
