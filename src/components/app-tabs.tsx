import { Tabs } from 'expo-router';
import { SymbolView } from 'expo-symbols';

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
          paddingTop: 10,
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
          tabBarIcon: ({ color, size }) => (
            <SymbolView
              name={{ ios: 'house.fill', android: 'home', web: 'home' }}
              tintColor={color}
              size={size}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="library"
        options={{
          title: 'My Library',
          tabBarIcon: ({ color, size }) => (
            <SymbolView
              name={{
                ios: 'books.vertical.fill',
                android: 'local_library',
                web: 'local_library',
              }}
              tintColor={color}
              size={size}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="explore"
        options={{
          title: 'Discover',
          tabBarIcon: ({ color, size }) => (
            <SymbolView
              name={{ ios: 'safari.fill', android: 'explore', web: 'explore' }}
              tintColor={color}
              size={size}
            />
          ),
        }}
      />
    </Tabs>
  );
}