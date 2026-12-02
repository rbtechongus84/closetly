import { Tabs } from 'expo-router';
import { Text } from 'react-native';
import { colors, fonts } from '../../lib/theme';

const icon = (emoji: string) => ({ focused }: { focused: boolean }) => (
  <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.45 }}>{emoji}</Text>
);

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.gold,
        tabBarInactiveTintColor: colors.cocoaSoft,
        tabBarLabelStyle: { fontFamily: fonts.medium, fontSize: 11 },
        tabBarStyle: { backgroundColor: colors.white, borderTopColor: colors.line, height: 86, paddingTop: 8 },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: icon('🤍') }} />
      <Tabs.Screen name="closet" options={{ title: 'Closet', tabBarIcon: icon('👗') }} />
      <Tabs.Screen name="looks" options={{ title: 'Outfits', tabBarIcon: icon('✨') }} />
      <Tabs.Screen name="calendar" options={{ title: 'Calendar', tabBarIcon: icon('📅') }} />
      <Tabs.Screen name="more" options={{ title: 'More', tabBarIcon: icon('🎀') }} />
    </Tabs>
  );
}
