import { Tabs } from 'expo-router';
import { ColorValue, Text } from 'react-native';
import { colors } from '@/theme';

const Icon = ({ label, color }: { label: string; color: ColorValue }) => <Text style={{ color, fontSize: 18, fontWeight: '800' }}>{label}</Text>;

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: colors.primary, tabBarInactiveTintColor: colors.muted, tabBarStyle: { height: 66, paddingTop: 7, paddingBottom: 8, borderTopColor: colors.border } }}>
      <Tabs.Screen name="index" options={{ title: 'Hoje', tabBarIcon: ({ color }) => <Icon label="●" color={color} /> }} />
      <Tabs.Screen name="history" options={{ title: 'Histórico', tabBarIcon: ({ color }) => <Icon label="▥" color={color} /> }} />
      <Tabs.Screen name="settings" options={{ title: 'Ajustes', tabBarIcon: ({ color }) => <Icon label="⚙" color={color} /> }} />
    </Tabs>
  );
}
