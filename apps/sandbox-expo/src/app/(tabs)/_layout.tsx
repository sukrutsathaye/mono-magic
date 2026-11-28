import { Tabs } from 'expo-router';

/**
 * Primary tab navigator for `Mono Magic Expo Sandbox` (`src/app/(tabs)/`).
 */
export default function TabLayout() {
  return (
    <Tabs screenOptions={{ headerShown: true }}>
      <Tabs.Screen name="index" options={{ title: 'Home' }} />
      <Tabs.Screen name="explore" options={{ title: 'Explore' }} />
    </Tabs>
  );
}
