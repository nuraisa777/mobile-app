import React from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#0984e3',
        headerShown: false, // Hides the double header at the top
        tabBarStyle: {
          height: 60,
          paddingBottom: 10,
        },
      }}>
      
      {/* 1. HOME TAB - VISIBLE */}
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => <Ionicons name="home" size={24} color={color} />,
        }}
      />

      {/* 2. STOCKS TAB - VISIBLE (Make sure this file is named 'two.tsx') */}
      <Tabs.Screen
        name="two"
        options={{
          title: 'Stocks',
          tabBarIcon: ({ color }) => <Ionicons name="cube" size={24} color={color} />,
        }}
      />

      {/* --- HIDDEN ROUTES --- */}
      {/* These stay in the folder so they work, but they don't show at the bottom */}

      <Tabs.Screen
        name="scanner"
        options={{
          href: null,
        }}
      />

      <Tabs.Screen
        name="review"
        options={{
          href: null,
        }}
      />

    </Tabs>
  );
}