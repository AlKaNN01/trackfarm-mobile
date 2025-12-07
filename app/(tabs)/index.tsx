import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';

import MenuButton from '../../components/MenuButton';
import StatCard from '../../components/StatCard';

export default function DashboardScreen() {
  const router = useRouter();

  const [stats, setStats] = useState({ 
    total: 0, 
    sick: 0,
    healthy: 0 
  });
  
  const [refreshing, setRefreshing] = useState(false);

  // ⚠️ IP ADRESİNİ KONTROL ET
  const API_URL = 'http://192.168.1.4:5000/animals'; 

  const fetchStats = async () => {
    try {
      const response = await fetch(API_URL);
      const data = await response.json();

      const totalCount = data.length;
      
      // HATA ÇÖZÜMÜ: (animal: any) diyerek tipini belirttik
      const sickCount = data.filter((animal: any) => animal.status === 'sick').length;
      
      const healthyCount = totalCount - sickCount;

      setStats({
        total: totalCount,
        sick: sickCount,
        healthy: healthyCount
      });

    } catch (error) {
      console.error("İstatistik hatası:", error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchStats();
    }, [])
  );

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchStats().then(() => setRefreshing(false));
  }, []);

  return (
    <ScrollView 
      style={styles.container} 
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {/* 1. HEADER */}
      <View style={styles.headerContainer}>
        <Text style={styles.farmName}>🌾 Yeşil Vadi Çiftliği</Text>
        <Text style={styles.farmerName}>Merhaba, Çiftçi Ahmet 👋</Text>
      </View>

      {/* 2. İSTATİSTİKLER */}
      <Text style={styles.sectionTitle}>Durum Özeti</Text>
      <View style={styles.statsRow}>
        <StatCard 
          title="Toplam Hayvan" 
          count={stats.total} 
          color="#3498db" 
        />
        <StatCard 
          title="Hasta Hayvan" 
          count={stats.sick} 
          color="#e74c3c" 
        />
      </View>

      {/* 3. MENÜ */}
      <Text style={styles.sectionTitle}>İşlemler</Text>
      <View style={styles.menuContainer}>
        <MenuButton 
          title="📋 Hayvan Listesi" 
          onPress={() => router.push('/(tabs)/animal-list')} 
        />
        <MenuButton 
          title="➕ Yeni Hayvan Ekle" 
          onPress={() => router.push('/add-animal')} 
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f6fa',
    padding: 20,
  },
  headerContainer: {
    marginTop: 40,
    marginBottom: 30,
    padding: 20,
    backgroundColor: '#fff',
    borderRadius: 15,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  farmName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#27ae60', 
    marginBottom: 5,
  },
  farmerName: {
    fontSize: 16,
    color: '#7f8c8d',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 15,
    marginLeft: 5,
  },
  statsRow: {
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    marginBottom: 30,
  },
  menuContainer: {
    marginBottom: 50,
  }
});