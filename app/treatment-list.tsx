import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

type Treatment = {
  id: number;
  medication_name: string;
  description: string;
  vet_notes: string;
  treatment_date: string;
};

export default function TreatmentListScreen() {
  const router = useRouter();
  const { animal_id, animal_name } = useLocalSearchParams<{ animal_id: string, animal_name: string }>(); 
  const [treatments, setTreatments] = useState<Treatment[]>([]);
  const [loading, setLoading] = useState(true);

  // ⚠️ IP ADRESİNİ GÜNCELLE
  const API_URL = 'http://192.168.1.4:5000/treatments'; 

  const fetchTreatments = async () => {
    try {
      const response = await fetch(`${API_URL}/${animal_id}`);
      const data = await response.json();
      setTreatments(data);
      setLoading(false);
    } catch (error) {
      console.error(error);
      setLoading(false);
    }
  };

  useFocusEffect(useCallback(() => { fetchTreatments(); }, []));

  const formatDate = (dateString: string) => {
    if (!dateString) return '-';
    return String(dateString).split('T')[0];
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>💊 Tedavi Geçmişi</Text>
      <Text style={styles.subHeader}>{animal_name}</Text>

      <TouchableOpacity 
        style={styles.addButton}
        onPress={() => router.push({ pathname: '/add-treatment', params: { animal_id } })}
      >
        <Text style={styles.addButtonText}>+ Yeni Tedavi Ekle</Text>
      </TouchableOpacity>

      {loading ? (
        <ActivityIndicator size="large" color="#e74c3c" />
      ) : (
        <FlatList
          data={treatments}
          keyExtractor={(item) => item.id.toString()}
          ListEmptyComponent={<Text style={styles.emptyText}>Henüz tedavi kaydı yok.</Text>}
          renderItem={({ item }) => (
            <TouchableOpacity 
              style={styles.card}
              onPress={() => router.push({
                pathname: '/edit-treatment',
                params: {
                  id: item.id,
                  medication_name: item.medication_name,
                  description: item.description,
                  vet_notes: item.vet_notes,
                  treatment_date: item.treatment_date
                }
              })}
            >
              <View style={styles.cardRow}>
                <Text style={styles.medName}>{item.medication_name}</Text>
                <Text style={styles.dateText}>{formatDate(item.treatment_date)}</Text>
              </View>
              
              <Text style={styles.desc}>📝 {item.description}</Text>
              {item.vet_notes ? <Text style={styles.vetNote}>Veteriner: {item.vet_notes}</Text> : null}
              
              <Text style={{fontSize: 12, color: '#e74c3c', marginTop: 8, fontWeight: 'bold'}}>Düzenle ›</Text>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f6fa', padding: 20 },
  header: { fontSize: 24, fontWeight: 'bold', textAlign: 'center', color: '#2c3e50' },
  subHeader: { fontSize: 16, textAlign: 'center', color: '#7f8c8d', marginBottom: 20 },
  addButton: { backgroundColor: '#e74c3c', padding: 12, borderRadius: 8, marginBottom: 20, alignItems: 'center' },
  addButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  card: { backgroundColor: '#fff', padding: 15, marginBottom: 10, borderRadius: 10, borderLeftWidth: 4, borderLeftColor: '#e74c3c', elevation: 2 },
  cardRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 },
  medName: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  dateText: { color: '#e74c3c', fontWeight: 'bold' },
  desc: { color: '#555', marginBottom: 5 },
  vetNote: { color: '#7f8c8d', fontSize: 12, fontStyle: 'italic' },
  emptyText: { textAlign: 'center', marginTop: 50, color: '#999' }
});