import React from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Platform } from 'react-native';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false, // Menüdeki sayfaların kendi başlığı olmasın
        tabBarActiveTintColor: '#27ae60',
        tabBarInactiveTintColor: '#95a5a6',
        tabBarStyle: {
          height: Platform.OS === 'ios' ? 90 : 70,
          paddingBottom: Platform.OS === 'ios' ? 30 : 10,
          paddingTop: 10,
          backgroundColor: '#fff',
          borderTopWidth: 1,
          borderTopColor: '#eee',
          elevation: 5,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: 'bold', marginTop: 2 }
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Ana Sayfa', tabBarIcon: ({ color }) => <Ionicons name="home-outline" size={24} color={color} /> }} />
      <Tabs.Screen name="animal-list" options={{ title: 'Hayvanlar', tabBarIcon: ({ color }) => <Ionicons name="paw-outline" size={24} color={color} /> }} />
      <Tabs.Screen name="vaccines" options={{ title: 'Aşılar', tabBarIcon: ({ color }) => <Ionicons name="flask-outline" size={24} color={color} /> }} />
      <Tabs.Screen name="treatments" options={{ title: 'Tedaviler', tabBarIcon: ({ color }) => <Ionicons name="medkit-outline" size={24} color={color} /> }} />
      <Tabs.Screen name="profile" options={{ title: 'Profil', tabBarIcon: ({ color }) => <Ionicons name="person-circle-outline" size={24} color={color} /> }} />
    </Tabs>
  );
}