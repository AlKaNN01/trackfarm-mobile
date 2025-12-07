import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, Alert, ScrollView, View } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';

export default function EditAnimalScreen() {
  const router = useRouter();
  
  // Ana sayfadan gönderilen hayvan bilgilerini yakalıyoruz
  const params = useLocalSearchParams(); 

  // --- 1. STATE (DURUMLAR) ---
  // Formu, gelen verilerle otomatik dolduruyoruz
  const [name, setName] = useState(params.name || '');
  const [status, setStatus] = useState(params.status || 'healthy');
  const [notes, setNotes] = useState(params.notes || '');

  // ⚠️ IP ADRESİNİ GÜNCELLE
  const API_URL = 'http://192.168.1.4:5000/animals'; 

  // --- 2. GÜNCELLEME FONKSİYONU (PUT) ---
  const handleUpdate = async () => {
    try {
      const response = await fetch(`${API_URL}/${params.id}`, {
        method: 'PUT', // Güncelleme işlemi
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: status,
          notes: notes
        })
      });

      if (response.ok) {
        Alert.alert('Başarılı', 'Bilgiler güncellendi!', [
          { text: 'Tamam', onPress: () => router.back() } // Geri dön
        ]);
      } else {
        Alert.alert('Hata', 'Güncelleme yapılamadı.');
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Hata', 'Sunucu hatası.');
    }
  };

  // --- 3. SİLME FONKSİYONU (DELETE) ---
  const handleDelete = async () => {
    Alert.alert('Emin misin?', 'Bu hayvanı silmek istediğine emin misin?', [
      { text: 'Vazgeç', style: 'cancel' },
      { 
        text: 'SİL', 
        style: 'destructive',
        onPress: async () => {
          try {
            await fetch(`${API_URL}/${params.id}`, { method: 'DELETE' });
            router.back(); // Silince geri dön
          } catch (error) {
            console.error(error);
          }
        }
      }
    ]);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.header}>Düzenle: {params.ear_tag_number}</Text>

      {/* İSİM ALANI */}
      <Text style={styles.label}>Hayvan Adı</Text>
      <TextInput
        style={styles.input} // Sadece okunabilir yaptık, isim değişmesin diye (Tercihe bağlı)
        value={params.name as string}
        editable={false} 
      />

      {/* DURUM SEÇİMİ (Basit Butonlar) */}
      <Text style={styles.label}>Sağlık Durumu</Text>
      <View style={styles.row}>
        <TouchableOpacity 
          style={[styles.statusBtn, status === 'healthy' && styles.statusBtnActiveGreen]}
          onPress={() => setStatus('healthy')}
        >
          <Text style={styles.btnText}>Sağlıklı ✅</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.statusBtn, status === 'sick' && styles.statusBtnActiveRed]}
          onPress={() => setStatus('sick')}
        >
          <Text style={styles.btnText}>Hasta ⚠️</Text>
        </TouchableOpacity>
      </View>

      {/* NOTLAR */}
      <Text style={styles.label}>Notlar</Text>
      <TextInput
        style={[styles.input, { height: 100 }]}
        placeholder="Tedavi notları vb."
        value={notes as string}
        onChangeText={setNotes}
        multiline
      />

      {/* GÜNCELLE BUTONU */}
      <TouchableOpacity style={styles.updateButton} onPress={handleUpdate}>
        <Text style={styles.updateButtonText}>GÜNCELLE</Text>
      </TouchableOpacity>

      {/* SİL BUTONU */}
      <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
        <Text style={styles.deleteButtonText}>BU HAYVANI SİL</Text>
      </TouchableOpacity>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 20, backgroundColor: '#fff' },
  header: { fontSize: 22, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  label: { fontSize: 16, fontWeight: '600', marginBottom: 5, marginTop: 15 },
  input: { borderWidth: 1, borderColor: '#ddd', padding: 12, borderRadius: 8, backgroundColor: '#f9f9f9', fontSize: 16 },
  
  row: { flexDirection: 'row', gap: 10 },
  statusBtn: { flex: 1, padding: 15, borderRadius: 8, borderWidth: 1, borderColor: '#ddd', alignItems: 'center' },
  statusBtnActiveGreen: { backgroundColor: '#dff9fb', borderColor: '#27ae60', borderWidth: 2 },
  statusBtnActiveRed: { backgroundColor: '#ffcccc', borderColor: '#c0392b', borderWidth: 2 },
  btnText: { fontWeight: 'bold' },

  updateButton: { backgroundColor: '#3498db', padding: 15, borderRadius: 10, marginTop: 30, alignItems: 'center' },
  updateButtonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  
  deleteButton: { marginTop: 15, padding: 15, alignItems: 'center' },
  deleteButtonText: { color: '#e74c3c', fontSize: 16, fontWeight: 'bold' }
});