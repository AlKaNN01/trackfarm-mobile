import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

// 1. TİP TANIMI (TypeScript'e aşının şeklini öğretiyoruz)
type Vaccine = {
  id: number;
  vaccine_name: string;
  status: string;
  scheduled_date: string;
  notes?: string; // Soru işareti (?) bu alanın boş olabileceğini gösterir
};

export default function VaccinationListScreen() {
  const router = useRouter();
  
  // Parametreleri alıyoruz (Türünü belirtiyoruz)
  const { animal_id, animal_name } = useLocalSearchParams<{ animal_id: string, animal_name: string }>(); 

  // 2. STATE TİPİ (Bu kutunun içinde 'Vaccine' türünde liste olacak diyoruz)
  const [vaccines, setVaccines] = useState<Vaccine[]>([]);
  const [loading, setLoading] = useState(true);

  // ⚠️ IP ADRESİNİ GÜNCELLE
  const API_URL = 'http://192.168.1.4:5000/vaccinations'; 

  // --- AŞILARI ÇEK ---
  const fetchVaccines = async () => {
    try {
      const response = await fetch(`${API_URL}/${animal_id}`);
      const data = await response.json();
      setVaccines(data);
      setLoading(false);
    } catch (error) {
      console.error(error);
      Alert.alert('Hata', 'Aşı bilgileri çekilemedi.');
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchVaccines();
    }, [])
  );

  // Tarih formatlayıcı
  const formatDate = (dateString: string) => {
    if (!dateString) return '-';
    return String(dateString).split('T')[0];
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>💉 Aşı Takvimi</Text>
      <Text style={styles.subHeader}>{animal_name} için kayıtlar</Text>

      {/* YENİ AŞI EKLE BUTONU */}
      <TouchableOpacity 
        style={styles.addButton}
        onPress={() => router.push({
          pathname: '/add-vaccination',
          params: { animal_id: animal_id } 
        })}
      >
        <Text style={styles.addButtonText}>+ Yeni Aşı Ekle</Text>
      </TouchableOpacity>

      {/* LİSTE */}
      {loading ? (
        <ActivityIndicator size="large" color="#3498db" />
      ) : (
        <FlatList
          data={vaccines}
          keyExtractor={(item) => item.id.toString()}
          ListEmptyComponent={
            <Text style={styles.emptyText}>Henüz aşı kaydı yok.</Text>
          }
          // renderItem kısmında 'item' artık Vaccine tipinde olduğu için hata vermez
          renderItem={({ item }) => (
            <TouchableOpacity 
              style={styles.card}
              onPress={() => router.push({
                pathname: '/edit-vaccination',
                params: { 
                  id: item.id,
                  vaccine_name: item.vaccine_name,
                  scheduled_date: item.scheduled_date,
                  status: item.status,
                  notes: item.notes
                }
              })}
            >
              <View style={styles.cardRow}>
                <Text style={styles.vaccineName}>{item.vaccine_name}</Text>
                <View style={[styles.badge, item.status === 'completed' ? styles.bgGreen : styles.bgOrange]}>
                  <Text style={styles.badgeText}>
                    {item.status === 'completed' ? 'Yapıldı ✅' : 'Bekliyor ⏳'}
                  </Text>
                </View>
              </View>

              <Text style={styles.dateText}>📅 Tarih: {formatDate(item.scheduled_date)}</Text>
              {item.notes ? <Text style={styles.noteText}>Not: {item.notes}</Text> : null}
              
              {/* Düzenle İpucu Yazısı */}
              <Text style={{fontSize: 12, color: '#3498db', marginTop: 8, fontWeight: 'bold'}}>Düzenle ›</Text>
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
  
  addButton: {
    backgroundColor: '#3498db', padding: 12, borderRadius: 8, marginBottom: 20, alignItems: 'center',
    shadowColor: "#000", shadowOpacity: 0.1, shadowRadius: 4, elevation: 3
  },
  addButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },

  card: {
    backgroundColor: '#fff', padding: 15, marginBottom: 10, borderRadius: 10,
    borderLeftWidth: 4, borderLeftColor: '#3498db', elevation: 2
  },
  cardRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  vaccineName: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  bgGreen: { backgroundColor: '#27ae60' }, 
  bgOrange: { backgroundColor: '#f39c12' }, 
  badgeText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },

  dateText: { color: '#555', fontSize: 14 },
  noteText: { color: '#95a5a6', fontSize: 12, marginTop: 5, fontStyle: 'italic' },
  emptyText: { textAlign: 'center', marginTop: 50, color: '#999' }
});