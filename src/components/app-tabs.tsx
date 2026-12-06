import { Tabs } from 'expo-router';

export default function AppTabs() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#9CCB75',
        tabBarInactiveTintColor: '#C5AB93',
        tabBarStyle: {
          backgroundColor: '#1B100C',
          borderTopColor: '#4A3428',
          height: 90,
          paddingTop: 8,
          paddingBottom: 8,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '500',
        },
        tabBarItemStyle: {
          flex: 1,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
        }}
      />

      <Tabs.Screen
        name="library"
        options={{
          title: 'My Library',
        }}
      />

      <Tabs.Screen
        name="explore"
        options={{
          title: 'Discover',
        }}
      />
    </Tabs>
  );
}