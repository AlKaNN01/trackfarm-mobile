import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, Alert, ScrollView, View, Switch } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';

export default function AddVaccinationScreen() {
  const router = useRouter();
  
  // Hangi hayvana aşı yapıyoruz?
  const { animal_id } = useLocalSearchParams(); 

  // --- FORM VERİLERİ ---
  const [vaccineName, setVaccineName] = useState('');
  const [date, setDate] = useState(''); // YYYY-AA-GG
  const [isDone, setIsDone] = useState(false); // Yapıldı mı? (Switch)
  const [notes, setNotes] = useState('');

  // ⚠️ IP ADRESİNİ GÜNCELLE
  const API_URL = 'http://192.168.1.4:5000/vaccinations'; 

  // Tarih formatlayıcı
  const handleDateChange = (text: string) => {
    let cleaned = text.replace(/[^0-9]/g, '');
    if (cleaned.length > 4) cleaned = cleaned.slice(0, 4) + '-' + cleaned.slice(4);
    if (cleaned.length > 7) cleaned = cleaned.slice(0, 7) + '-' + cleaned.slice(7);
    if (cleaned.length > 10) cleaned = cleaned.slice(0, 10);
    setDate(cleaned);
  };

  const handleSave = async () => {
    if (!vaccineName || !date) {
      Alert.alert('Eksik Bilgi', 'Aşı adı ve tarih zorunludur.');
      return;
    }

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          animal_id: animal_id,
          vaccine_name: vaccineName,
          scheduled_date: date,
          status: isDone ? 'completed' : 'pending',
          notes: notes
        })
      });

      if (response.ok) {
        Alert.alert('Başarılı', 'Aşı takvime eklendi!', [
          { text: 'Tamam', onPress: () => router.back() } 
        ]);
      } else {
        Alert.alert('Hata', 'Kaydedilemedi.');
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Bağlantı Hatası', 'Sunucuya ulaşılamadı.');
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.header}>Yeni Aşı Ekle</Text>

      {/* AŞI ADI */}
      <Text style={styles.label}>Aşı Adı</Text>
      <TextInput
        style={styles.input}
        placeholder="Örn: Şap, Brucella"
        value={vaccineName}
        onChangeText={setVaccineName}
      />

      {/* TARİH */}
      <Text style={styles.label}>Planlanan Tarih</Text>
      <TextInput
        style={styles.input}
        placeholder="YYYY-AA-GG"
        value={date}
        onChangeText={handleDateChange}
        keyboardType="numeric"
        maxLength={10}
      />

      {/* DURUM (SWITCH) */}
      <View style={styles.switchContainer}>
        <Text style={styles.label}>Aşı Yapıldı mı?</Text>
        <View style={styles.switchRow}>
          <Text style={{ color: isDone ? '#27ae60' : '#7f8c8d', fontWeight: 'bold' }}>
            {isDone ? 'EVET, YAPILDI' : 'HAYIR, BEKLİYOR'}
          </Text>
          <Switch
            trackColor={{ false: "#767577", true: "#27ae60" }}
            thumbColor={isDone ? "#fff" : "#f4f3f4"}
            onValueChange={setIsDone}
            value={isDone}
          />
        </View>
      </View>

      {/* NOTLAR */}
      <Text style={styles.label}>Notlar (Opsiyonel)</Text>
      <TextInput
        style={[styles.input, { height: 80 }]}
        placeholder="Veteriner notu vb."
        value={notes}
        onChangeText={setNotes}
        multiline
      />

      <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
        <Text style={styles.saveButtonText}>KAYDET</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 20, backgroundColor: '#fff' },
  header: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, textAlign: 'center', color: '#2c3e50' },
  label: { fontSize: 16, fontWeight: '600', marginBottom: 8, marginTop: 15, color: '#34495e' },
  input: { borderWidth: 1, borderColor: '#ddd', padding: 12, borderRadius: 8, backgroundColor: '#f9f9f9', fontSize: 16 },
  
  switchContainer: { marginTop: 20, marginBottom: 10 },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#f0f0f0', padding: 15, borderRadius: 8, marginTop: 5 },

  saveButton: { backgroundColor: '#2980b9', padding: 15, borderRadius: 10, marginTop: 40, alignItems: 'center', elevation: 5 },
  saveButtonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
});