import React, { useState, useCallback } from 'react';
import { StyleSheet, Text, View, FlatList, ActivityIndicator, RefreshControl } from 'react-native';
import { useFocusEffect } from 'expo-router';

type Treatment = {
  id: number;
  medication_name: string;
  description: string;
  treatment_date: string;
  animal_name: string;
  ear_tag_number: string;
};

export default function TreatmentsScreen() {
  const [treatments, setTreatments] = useState<Treatment[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // ⚠️ IP ADRESİNİ GÜNCELLE
  const API_URL = 'http://192.168.1.4:5000/treatments'; 

  const fetchAllTreatments = async () => {
    try {
      const response = await fetch(API_URL);
      const data = await response.json();
      setTreatments(data);
      setLoading(false);
    } catch (error) {
      console.error(error);
      setLoading(false);
    }
  };

  useFocusEffect(useCallback(() => { fetchAllTreatments(); }, []));

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchAllTreatments().then(() => setRefreshing(false));
  }, []);

  const formatDate = (dateString: string) => {
    if (!dateString) return '-';
    return String(dateString).split('T')[0];
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>💊 Aktif Tedaviler</Text>
      
      {loading ? (
        <ActivityIndicator size="large" color="#e74c3c" />
      ) : (
        <FlatList
          data={treatments}
          keyExtractor={(item) => item.id.toString()}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          ListEmptyComponent={<Text style={styles.emptyText}>Kayıtlı tedavi yok.</Text>}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.row}>
                <Text style={styles.medName}>{item.medication_name}</Text>
                <Text style={styles.date}>{formatDate(item.treatment_date)}</Text>
              </View>
              
              <Text style={styles.animalInfo}>
                😷 {item.animal_name} ({item.ear_tag_number})
              </Text>
              
              <Text style={styles.desc} numberOfLines={2}>
                {item.description}
              </Text>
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
  
  card: { backgroundColor: '#fff', padding: 15, marginBottom: 12, borderRadius: 10, elevation: 2, borderLeftWidth: 5, borderLeftColor: '#e74c3c' },
  
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 },
  medName: { fontSize: 16, fontWeight: 'bold', color: '#c0392b' },
  date: { fontSize: 14, color: '#555', fontWeight: 'bold' },
  animalInfo: { fontSize: 14, color: '#333', marginBottom: 5, fontWeight: '600' },
  desc: { fontSize: 13, color: '#7f8c8d' }
});