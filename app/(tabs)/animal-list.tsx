import React, { useState, useCallback } from 'react';
import { StyleSheet, Text, View, FlatList, ActivityIndicator, TouchableOpacity, RefreshControl } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router'; 

export default function AnimalListScreen() {
  const router = useRouter();
  const [animals, setAnimals] = useState<any[]>([]); 
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // ⚠️ IP ADRESİNİ KONTROL ET
  const API_URL = 'http://192.168.1.4:5000/animals'; 

  const fetchAnimals = async () => {
    try {
      const response = await fetch(API_URL);
      const data = await response.json();
      setAnimals(data);
      setLoading(false);
    } catch (error) {
      console.error(error);
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchAnimals();
    }, [])
  );

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchAnimals().then(() => setRefreshing(false));
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.header}>📋 Hayvan Listesi</Text>
      
      {/* EKLEME BUTONU */}
      <TouchableOpacity 
        style={styles.addButton} 
        onPress={() => router.push('/add-animal')}
      >
        <Text style={styles.addButtonText}>+ Yeni Ekle</Text>
      </TouchableOpacity>

      {loading ? (
        <ActivityIndicator size="large" color="#27ae60" />
      ) : (
        <FlatList
          data={animals}
          keyExtractor={(item) => item.id.toString()}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          ListEmptyComponent={<Text style={styles.emptyText}>Kayıtlı hayvan yok.</Text>}
          renderItem={({ item }) => (
            <TouchableOpacity 
              style={styles.card}
              onPress={() => router.push({
                pathname: '/animal-detail',
                params: {id: item.id, 
                  ear_tag_number: item.ear_tag_number, 
                  name: item.name, 
                  status: item.status, 
                  notes: item.notes,
                  // Yeni eklenenleri de gönderiyoruz:
                  breed: item.breed,
                  gender: item.gender,
                  birth_date: item.birth_date }
              })}
            >
              <View style={styles.cardHeader}>
                <Text style={styles.title}>{item.name || 'İsimsiz'}</Text>
                <Text style={[styles.statusBadge, { color: item.status === 'sick' ? 'red' : 'green' }]}>
                  {item.status === 'sick' ? 'Hasta ⚠️' : 'Sağlıklı ✅'}
                </Text>
              </View>
              <Text style={styles.infoText}>Küpe No: {item.ear_tag_number}</Text>
              <Text style={styles.infoText}>Irk: {item.breed}</Text>
              <Text style={{color:'#3498db', marginTop:5, fontSize:12, fontWeight:'bold'}}>Profili Gör ›</Text>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f0f0', paddingTop: 55, paddingHorizontal: 20 },
  header: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, textAlign: 'center', color: '#2c3e50' },
  addButton: { backgroundColor: '#3498db', padding: 10, borderRadius: 8, marginBottom: 15, alignItems: 'center' },
  addButtonText: { color: '#fff', fontWeight: 'bold' },
  card: { backgroundColor: '#fff', padding: 15, marginBottom: 10, borderRadius: 12, borderLeftWidth: 5, borderLeftColor: '#27ae60', elevation: 2 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 },
  title: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  statusBadge: { fontWeight: 'bold' },
  infoText: { color: '#666' },
  emptyText: { textAlign: 'center', marginTop: 50, color: '#999' }
});