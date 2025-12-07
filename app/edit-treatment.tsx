import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, Alert, ScrollView, View } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';

export default function EditTreatmentScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();

  // Gelen verileri form alanlarına dolduruyoruz
  const [medName, setMedName] = useState(params.medication_name as string);
  const [desc, setDesc] = useState(params.description as string);
  const [vetNotes, setVetNotes] = useState(params.vet_notes as string);
  const [date, setDate] = useState(params.treatment_date ? String(params.treatment_date).split('T')[0] : '');

  // ⚠️ IP ADRESİNİ GÜNCELLE
  const API_URL = 'http://192.168.1.4:5000/treatments'; 

  const handleUpdate = async () => {
    try {
      const response = await fetch(`${API_URL}/${params.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          medication_name: medName,
          description: desc,
          vet_notes: vetNotes,
          treatment_date: date
        })
      });

      if (response.ok) {
        Alert.alert('Başarılı', 'Tedavi güncellendi!', [{ text: 'Tamam', onPress: () => router.back() }]);
      } else {
        Alert.alert('Hata', 'Güncelleme yapılamadı.');
      }
    } catch (error) {
      Alert.alert('Hata', 'Sunucu hatası.');
    }
  };

  const handleDelete = () => {
    Alert.alert('Silinecek', 'Bu tedaviyi silmek istiyor musunuz?', [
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
      <Text style={styles.header}>Tedaviyi Düzenle</Text>

      <Text style={styles.label}>İlaç Adı</Text>
      <TextInput style={styles.input} value={medName} onChangeText={setMedName} />

      <Text style={styles.label}>Tarih</Text>
      <TextInput style={styles.input} value={date} onChangeText={setDate} keyboardType="numeric" maxLength={10} />

      <Text style={styles.label}>Açıklama / Plan</Text>
      <TextInput style={[styles.input, {height:60}]} value={desc} onChangeText={setDesc} multiline />

      <Text style={styles.label}>Veteriner Notları</Text>
      <TextInput style={[styles.input, {height:60}]} value={vetNotes} onChangeText={setVetNotes} multiline />

      <TouchableOpacity style={styles.updateButton} onPress={handleUpdate}>
        <Text style={styles.btnText}>GÜNCELLE</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
        <Text style={styles.deleteText}>BU TEDAVİYİ SİL</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 20, backgroundColor: '#fff' },
  header: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, textAlign: 'center', color: '#2c3e50' },
  label: { fontSize: 16, fontWeight: '600', marginBottom: 5, marginTop: 15, color: '#34495e' },
  input: { borderWidth: 1, borderColor: '#ddd', padding: 12, borderRadius: 8, backgroundColor: '#f9f9f9', fontSize: 16 },
  updateButton: { backgroundColor: '#3498db', padding: 15, borderRadius: 10, marginTop: 40, alignItems: 'center' },
  btnText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  deleteButton: { marginTop: 15, padding: 15, alignItems: 'center' },
  deleteText: { color: '#e74c3c', fontSize: 16, fontWeight: 'bold' }
});