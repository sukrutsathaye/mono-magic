import { Tabs } from 'expo-router';

/**
 * Primary tab navigator for `Mono Magic Expo Sandbox` (`src/app/(tabs)/`).
 */
export default function TabLayout() {
  return (
    <Tabs screenOptions={{ headerShown: true }}>
      <Tabs.Screen name="index" options={{ title: 'Atoms' }} />
      <Tabs.Screen name="molecules" options={{ title: 'Molecules' }} />
      <Tabs.Screen name="settings" options={{ title: 'Theme' }} />
    </Tabs>
  );
}
