import { Tabs } from 'expo-router';
import BottomTabBar from '../../components/ui/BottomTabBar';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
      }}
      tabBar={(props) => <BottomTabBar {...props} />}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Beranda',
        }}
      />
      <Tabs.Screen
        name="chat"
        options={{
          title: 'Chat AI',
        }}
      />
      <Tabs.Screen
        name="dashboard"
        options={{
          title: 'Dashboard',
        }}
      />
      <Tabs.Screen
        name="psikolog"
        options={{
          title: 'Psikolog',
        }}
      />
    </Tabs>
  );
}
