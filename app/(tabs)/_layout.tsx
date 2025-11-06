import { Tabs } from 'expo-router';
import React from 'react';

import { HapticTab } from '@/components/haptic-tab';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function TabLayout() {
  const colorScheme = useColorScheme();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#f25151',
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarStyle: {
          backgroundColor: '#1a1a1a',
        },
      }}>
      <Tabs.Screen
        name='(cameras)'
        options={{
          title: 'Cameras',
          tabBarIcon: ({ color }) => (
            <IconSymbol size={28} name='camera.fill' color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name='(settings)/index'
        options={{
          title: 'Settings',
          tabBarIcon: ({ color }) => (
            <IconSymbol size={28} name='gear' color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
