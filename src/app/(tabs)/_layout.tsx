import Feather from '@expo/vector-icons/Feather';
import { Tabs } from 'expo-router';
import { IconName, useColors } from '@/src/components/ui';

const TABS: { name: string; title: string; icon: IconName }[] = [
  { name: 'index', title: 'Treinar', icon: 'play-circle' },
  { name: 'montar', title: 'Montar', icon: 'clipboard' },
  { name: 'evolucao', title: 'Evolução', icon: 'trending-up' },
  { name: 'nutricao', title: 'Nutrição', icon: 'pie-chart' },
  { name: 'ajustes', title: 'Ajustes', icon: 'settings' },
];
export default function TabsLayout() {
  const c = useColors();
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: c.accent, tabBarInactiveTintColor: c.muted, tabBarStyle: { backgroundColor: c.backgroundCard, borderTopColor: c.borderColor }, tabBarLabelStyle: { fontSize: 11, fontWeight: '600' } }}>
      {TABS.map((t) => <Tabs.Screen key={t.name} name={t.name} options={{ title: t.title, tabBarIcon: ({ color }) => <Feather name={t.icon} size={22} color={color} /> }} />)}
    </Tabs>
  );
}
