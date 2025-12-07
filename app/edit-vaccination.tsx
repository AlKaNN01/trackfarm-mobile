import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, Alert, ScrollView, View, Switch } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';

export default function EditVaccinationScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();

  // --- FORM VERİLERİ (Gelen verilerle dolduruyoruz) ---
  const [vaccineName, setVaccineName] = useState(params.vaccine_name as string);
  const [date, setDate] = useState(params.scheduled_date ? String(params.scheduled_date).split('T')[0] : '');
  const [isDone, setIsDone] = useState(params.status === 'completed');
  const [notes, setNotes] = useState(params.notes as string || '');

  // ⚠️ IP ADRESİNİ GÜNCELLE
  const API_URL = 'http://192.168.1.4:5000/vaccinations'; 

  const handleDateChange = (text: string) => {
    let cleaned = text.replace(/[^0-9]/g, '');
    if (cleaned.length > 4) cleaned = cleaned.slice(0, 4) + '-' + cleaned.slice(4);
    if (cleaned.length > 7) cleaned = cleaned.slice(0, 7) + '-' + cleaned.slice(7);
    if (cleaned.length > 10) cleaned = cleaned.slice(0, 10);
    setDate(cleaned);
  };

  // --- GÜNCELLEME (PUT) ---
  const handleUpdate = async () => {
    try {
      const response = await fetch(`${API_URL}/${params.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vaccine_name: vaccineName,
          scheduled_date: date,
          status: isDone ? 'completed' : 'pending',
          notes: notes
        })
      });

      if (response.ok) {
        Alert.alert('Başarılı', 'Aşı bilgileri güncellendi!', [
          { text: 'Tamam', onPress: () => router.back() } 
        ]);
      } else {
        Alert.alert('Hata', 'Güncelleme yapılamadı.');
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Hata', 'Sunucu hatası.');
    }
  };

  // --- SİLME (DELETE) ---
  const handleDelete = () => {
    Alert.alert('Silinecek', 'Bu aşı kaydını silmek istediğine emin misin?', [
      { text: 'Vazgeç', style: 'cancel' },
      { 
        text: 'SİL', 
        style: 'destructive',
        onPress: async () => {
          try {
            await fetch(`${API_URL}/${params.id}`, { method: 'DELETE' });
            router.back(); 
          } catch (error) {
            console.error(error);
          }
        }
      }
    ]);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.header}>Aşıyı Düzenle</Text>

      <Text style={styles.label}>Aşı Adı</Text>
      <TextInput style={styles.input} value={vaccineName} onChangeText={setVaccineName} />

      <Text style={styles.label}>Tarih</Text>
      <TextInput style={styles.input} value={date} onChangeText={handleDateChange} keyboardType="numeric" maxLength={10} />

      <View style={styles.switchContainer}>
        <Text style={styles.label}>Durum</Text>
        <View style={styles.switchRow}>
          <Text style={{ color: isDone ? '#27ae60' : '#f39c12', fontWeight: 'bold' }}>
            {isDone ? 'TAMAMLANDI ✅' : 'BEKLİYOR ⏳'}
          </Text>
          <Switch
            trackColor={{ false: "#767577", true: "#27ae60" }}
            thumbColor={isDone ? "#fff" : "#f4f3f4"}
            onValueChange={setIsDone}
            value={isDone}
          />
        </View>
      </View>

      <Text style={styles.label}>Notlar</Text>
      <TextInput style={[styles.input, { height: 80 }]} value={notes} onChangeText={setNotes} multiline />

      <TouchableOpacity style={styles.updateButton} onPress={handleUpdate}>
        <Text style={styles.btnText}>GÜNCELLE</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
        <Text style={styles.deleteText}>BU KAYDI SİL</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 20, backgroundColor: '#fff' },
  header: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, textAlign: 'center', color: '#2c3e50' },
  label: { fontSize: 16, fontWeight: '600', marginBottom: 8, marginTop: 15, color: '#34495e' },
  input: { borderWidth: 1, borderColor: '#ddd', padding: 12, borderRadius: 8, backgroundColor: '#f9f9f9', fontSize: 16 },
  switchContainer: { marginTop: 20 },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#f0f0f0', padding: 15, borderRadius: 8, marginTop: 5 },
  
  updateButton: { backgroundColor: '#3498db', padding: 15, borderRadius: 10, marginTop: 40, alignItems: 'center' },
  btnText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  
  deleteButton: { marginTop: 15, padding: 15, alignItems: 'center' },
  deleteText: { color: '#e74c3c', fontSize: 16, fontWeight: 'bold' }
});