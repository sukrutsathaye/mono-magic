import { Tabs } from 'expo-router';
import { MagicIcon, useMagicPaperColors } from '@mono-magic/rn-paper';

/**
 * Primary tab navigator for `Mono Magic Expo Sandbox` (`src/app/(tabs)/`),
 * wired to Material 3 theme colors and `MagicIcon` tab bar glyphs.
 */
export default function TabLayout() {
  const { colors } = useMagicPaperColors();

  return (
    <Tabs
      screenOptions={{
        headerShown: true,
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.onSurface,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.surfaceVariant,
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.onSurfaceVariant,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Atoms',
          tabBarIcon: ({ color, size }) => (
            <MagicIcon icon="widgets" color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="molecules"
        options={{
          title: 'Molecules',
          tabBarIcon: ({ color, size }) => (
            <MagicIcon icon="layers" color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Theme',
          tabBarIcon: ({ color, size }) => (
            <MagicIcon icon="palette" color={color} size={size} />
          ),
        }}
      />
    </Tabs>
  );
}
