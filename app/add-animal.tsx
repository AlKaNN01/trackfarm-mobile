import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView, Platform,
  ScrollView,
  StyleSheet, Text, TextInput, TouchableOpacity,
  View
} from 'react-native';

export default function AddAnimalScreen() {
  const router = useRouter();
  
  // --- 1. FORM VERİLERİ ---
  const [tagNumber, setTagNumber] = useState('TR-');
  const [name, setName] = useState('');             
  const [breed, setBreed] = useState('');           
  const [gender, setGender] = useState('female');   
  const [birthDate, setBirthDate] = useState('');   
  const [status, setStatus] = useState('healthy');  

  const popularBreeds = ['Holstein', 'Simental', 'Montofon', 'Angus', 'Yerli Kara'];

  // ⚠️ IP ADRESİNİ GÜNCELLE
  const API_URL = 'http://192.168.1.4:5000/animals'; 

  // --- FORMATLAYICILAR ---
  const handleDateChange = (text: string) => {
    let cleaned = text.replace(/[^0-9]/g, '');
    if (cleaned.length > 4) cleaned = cleaned.slice(0, 4) + '-' + cleaned.slice(4);
    if (cleaned.length > 7) cleaned = cleaned.slice(0, 7) + '-' + cleaned.slice(7);
    if (cleaned.length > 10) cleaned = cleaned.slice(0, 10);
    setBirthDate(cleaned);
  };

  const handleTagChange = (text: string) => {
    if (!text.startsWith('TR-')) setTagNumber('TR-');
    else setTagNumber(text.toUpperCase());
  };

  // --- KAYDET ---
  const handleSave = async () => {
    if (tagNumber.length < 4) {
      Alert.alert('Eksik Bilgi', 'Lütfen küpe numarasını tamamlayınız.');
      return;
    }
    if (birthDate && birthDate.length !== 10) {
      Alert.alert('Hatalı Tarih', 'Tarih formatı tam değil. (Yıl-Ay-Gün)');
      return;
    }

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: 1, 
          ear_tag_number: tagNumber,
          name: name,
          breed: breed || 'Bilinmiyor',
          gender: gender,         
          birth_date: birthDate || null,
          status: status
        })
      });

      if (response.ok) {
        Alert.alert('Başarılı', 'Hayvan başarıyla kaydedildi!', [
          { text: 'Tamam', onPress: () => router.back() } 
        ]);
      } else {
        Alert.alert('Hata', 'Kaydedilemedi. Küpe numarası çakışıyor olabilir.');
      }
    } catch (error) {
      Alert.alert('Bağlantı Hatası', 'Sunucuya ulaşılamadı.');
    }
  };

  return (
    // İŞTE ÇÖZÜM BURADA: Klavye açılınca ekranı yukarı iter
    <KeyboardAvoidingView 
      style={{ flex: 1 }} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={100} // Header payı
    >
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.header}>Detaylı Hayvan Ekle</Text>

        {/* 1. KÜPE NUMARASI */}
        <Text style={styles.label}>Küpe Numarası *</Text>
        <TextInput
          style={styles.input}
          value={tagNumber}
          onChangeText={handleTagChange}
          maxLength={20}
        />

        {/* 2. İSİM */}
        <Text style={styles.label}>İsim (Opsiyonel)</Text>
        <TextInput
          style={styles.input}
          placeholder="Örn: Sarıkız"
          value={name}
          onChangeText={setName}
        />

        {/* 3. IRK */}
        <Text style={styles.label}>Irk (Hızlı Seçim)</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.breedScroll}>
          {popularBreeds.map((item) => (
            <TouchableOpacity 
              key={item} 
              style={[styles.breedChip, breed === item && styles.breedChipSelected]}
              onPress={() => setBreed(item)}
            >
              <Text style={[styles.breedText, breed === item && styles.whiteText]}>{item}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
        <TextInput
          style={[styles.input, { marginTop: 10 }]}
          placeholder="Veya elle yazınız..."
          value={breed}
          onChangeText={setBreed}
        />

        {/* 4. CİNSİYET */}
        <Text style={styles.label}>Cinsiyet</Text>
        <View style={styles.row}>
          <TouchableOpacity 
            style={[styles.selectBtn, gender === 'female' && styles.femaleBtnSelected]} 
            onPress={() => setGender('female')}
          >
            <Text style={[styles.btnText, gender === 'female' && styles.whiteText]}>Dişi 🐮</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.selectBtn, gender === 'male' && styles.maleBtnSelected]} 
            onPress={() => setGender('male')}
          >
            <Text style={[styles.btnText, gender === 'male' && styles.whiteText]}>Erkek 🐂</Text>
          </TouchableOpacity>
        </View>

        {/* 5. DOĞUM TARİHİ */}
        <Text style={styles.label}>Doğum Tarihi</Text>
        <TextInput
          style={styles.input}
          placeholder="YYYY-AA-GG (Sadece sayı girin)"
          value={birthDate}
          onChangeText={handleDateChange}
          keyboardType="numeric" 
          maxLength={10} 
        />
        <Text style={styles.hint}>Örn: 20230520</Text>

        {/* 6. SAĞLIK DURUMU */}
        <Text style={styles.label}>Başlangıç Durumu</Text>
        <View style={styles.row}>
          <TouchableOpacity 
            style={[styles.selectBtn, status === 'healthy' && styles.healthyBtnSelected]} 
            onPress={() => setStatus('healthy')}
          >
            <Text style={[styles.btnText, status === 'healthy' && styles.whiteText]}>Sağlıklı ✅</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.selectBtn, status === 'sick' && styles.sickBtnSelected]} 
            onPress={() => setStatus('sick')}
          >
            <Text style={[styles.btnText, status === 'sick' && styles.whiteText]}>Hasta ⚠️</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
          <Text style={styles.saveButtonText}>KAYDET</Text>
        </TouchableOpacity>
        
        {/* Alt boşluk (Klavye tam kapanmazsa diye garanti payı) */}
        <View style={{ height: 50 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 20, backgroundColor: '#fff' },
  header: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, textAlign: 'center', color: '#2c3e50' },
  label: { fontSize: 16, fontWeight: '600', marginBottom: 8, marginTop: 15, color: '#34495e' },
  hint: { fontSize: 12, color: '#95a5a6', marginTop: 5 },
  input: { borderWidth: 1, borderColor: '#ddd', padding: 12, borderRadius: 8, backgroundColor: '#f9f9f9', fontSize: 16 },
  
  breedScroll: { flexDirection: 'row', marginBottom: 5 },
  breedChip: { paddingHorizontal: 15, paddingVertical: 8, borderRadius: 20, backgroundColor: '#ecf0f1', marginRight: 10, borderWidth: 1, borderColor: '#bdc3c7' },
  breedChipSelected: { backgroundColor: '#3498db', borderColor: '#3498db' },
  breedText: { fontWeight: '600', color: '#7f8c8d' },
  whiteText: { color: '#fff' },
  
  row: { flexDirection: 'row', gap: 10 },
  selectBtn: { flex: 1, padding: 15, borderRadius: 8, borderWidth: 1, borderColor: '#ddd', alignItems: 'center', backgroundColor: '#fff' },
  btnText: { fontSize: 16, fontWeight: 'bold', color: '#7f8c8d' },

  femaleBtnSelected: { backgroundColor: '#ff9ff3', borderColor: '#ff9ff3' },
  maleBtnSelected:   { backgroundColor: '#54a0ff', borderColor: '#54a0ff' },
  healthyBtnSelected:{ backgroundColor: '#27ae60', borderColor: '#27ae60' },
  sickBtnSelected:   { backgroundColor: '#e74c3c', borderColor: '#e74c3c' },

  saveButton: { backgroundColor: '#2c3e50', padding: 15, borderRadius: 10, marginTop: 40, marginBottom: 10, alignItems: 'center', elevation: 5 },
  saveButtonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
});