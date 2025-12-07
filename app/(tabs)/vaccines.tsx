import React, { useState, useCallback } from 'react';
import { StyleSheet, Text, View, FlatList, ActivityIndicator, RefreshControl } from 'react-native';
import { useFocusEffect } from 'expo-router';

// Aşı Veri Tipi
type Vaccine = {
  id: number;
  vaccine_name: string;
  status: string;
  scheduled_date: string;
  animal_name: string; // Backend'den JOIN ile geliyor
  ear_tag_number: string;
};

export default function VaccinesScreen() {
  const [vaccines, setVaccines] = useState<Vaccine[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // ⚠️ IP ADRESİNİ GÜNCELLE
  const API_URL = 'http://192.168.1.4:5000/vaccinations'; 

  const fetchAllVaccines = async () => {
    try {
      const response = await fetch(API_URL); // Tüm aşıları çek
      const data = await response.json();
      setVaccines(data);
      setLoading(false);
    } catch (error) {
      console.error(error);
      setLoading(false);
    }
  };

  useFocusEffect(useCallback(() => { fetchAllVaccines(); }, []));

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchAllVaccines().then(() => setRefreshing(false));
  }, []);

  const formatDate = (dateString: string) => {
    if (!dateString) return '-';
    return String(dateString).split('T')[0];
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>💉 Genel Aşı Takvimi</Text>
      
      {loading ? (
        <ActivityIndicator size="large" color="#3498db" />
      ) : (
        <FlatList
          data={vaccines}
          keyExtractor={(item) => item.id.toString()}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          ListEmptyComponent={<Text style={styles.emptyText}>Kayıtlı aşı bulunamadı.</Text>}
          renderItem={({ item }) => (
            <View style={[styles.card, item.status === 'completed' ? styles.cardDone : styles.cardPending]}>
              <View style={styles.row}>
                <Text style={styles.vaccineName}>{item.vaccine_name}</Text>
                <Text style={styles.date}>{formatDate(item.scheduled_date)}</Text>
              </View>
              
              <Text style={styles.animalInfo}>
                🐮 {item.animal_name} ({item.ear_tag_number})
              </Text>

              <View style={styles.statusContainer}>
                <Text style={[styles.statusText, item.status === 'completed' ? {color:'green'} : {color:'#d35400'}]}>
                  {item.status === 'completed' ? 'TAMAMLANDI ✅' : 'BEKLİYOR ⏳'}
                </Text>
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f6fa', padding: 20, paddingTop: 50 },
  header: { fontSize: 22, fontWeight: 'bold', marginBottom: 20, textAlign: 'center', color: '#2c3e50' },
  emptyText: { textAlign: 'center', marginTop: 50, color: '#999' },
  
  card: { backgroundColor: '#fff', padding: 15, marginBottom: 12, borderRadius: 10, elevation: 2, borderLeftWidth: 5 },
  cardPending: { borderLeftColor: '#f39c12' }, // Bekleyenler Turuncu Çizgi
  cardDone: { borderLeftColor: '#27ae60' }, // Bitenler Yeşil Çizgi
  
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 },
  vaccineName: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  date: { fontSize: 14, color: '#555', fontWeight: 'bold' },
  animalInfo: { fontSize: 14, color: '#7f8c8d', marginBottom: 5 },
  statusContainer: { alignSelf: 'flex-start', backgroundColor: '#f0f0f0', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 5 },
  statusText: { fontSize: 12, fontWeight: 'bold' }
});