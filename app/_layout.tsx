import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack screenOptions={{ headerStyle: { backgroundColor: '#fff' }, headerTintColor: '#2c3e50', headerTitleStyle: { fontWeight: 'bold' } }}>
      
      {/* 1. ANA MENÜ (Alt sekmeler burada çalışır) */}
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />

      {/* 2. DETAY SAYFALARI (Bunlar açılınca Geri Butonu otomatik çıkar) */}
      <Stack.Screen name="add-animal" options={{ title: 'Yeni Hayvan Ekle' }} />
      <Stack.Screen name="edit-animal" options={{ title: 'Hayvanı Düzenle' }} />
      <Stack.Screen name="animal-detail" options={{ title: 'Hayvan Profili' }} />

      <Stack.Screen name="vaccination-list" options={{ title: 'Aşı Geçmişi' }} />
      <Stack.Screen name="add-vaccination" options={{ title: 'Aşı Ekle' }} />
      <Stack.Screen name="edit-vaccination" options={{ title: 'Aşı Düzenle' }} />

      <Stack.Screen name="treatment-list" options={{ title: 'Tedavi Geçmişi' }} />
      <Stack.Screen name="add-treatment" options={{ title: 'Tedavi Ekle' }} />
      <Stack.Screen name="edit-treatment" options={{ title: 'Tedavi Düzenle' }} />
    </Stack>
  );
}