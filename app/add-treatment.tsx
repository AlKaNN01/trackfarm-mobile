import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, Alert, ScrollView, View, Switch, Platform, KeyboardAvoidingView } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';

// --- TİP TANIMLAMALARI ---
type Option = { label: string; value: string; };

type DropdownProps = {
  label: string;
  options: Option[];
  selectedValue: string;
  onSelect: (value: string) => void;
};

// --- ÖZEL DROPDOWN ---
const CustomDropdown = ({ label, options, selectedValue, onSelect }: DropdownProps) => {
  const [visible, setVisible] = useState(false);
  const selectedLabel = options.find(opt => opt.value === selectedValue)?.label;

  return (
    <View style={styles.dropdownContainer}>
      <Text style={styles.label}>{label}</Text>
      <TouchableOpacity style={styles.dropdownButton} onPress={() => setVisible(!visible)}>
        <Text style={styles.dropdownButtonText}>{selectedLabel || 'Seçiniz...'}</Text>
        <Text style={styles.arrow}>▼</Text>
      </TouchableOpacity>
      {visible && (
        <View style={styles.dropdownList}>
          {options.map((item) => (
            <TouchableOpacity key={item.value} style={styles.dropdownItem} onPress={() => { onSelect(item.value); setVisible(false); }}>
              <Text style={styles.dropdownItemText}>{item.label}</Text>
              {selectedValue === item.value && <Text style={styles.check}>✓</Text>}
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
};

export default function AddTreatmentScreen() {
  const router = useRouter();
  const { animal_id } = useLocalSearchParams<{ animal_id: string }>(); 

  // --- FORM VERİLERİ ---
  const [medName, setMedName] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]); // Bugünün tarihi varsayılan
  const [vetNotes, setVetNotes] = useState('');
  
  // --- PLANLAMA ---
  const [duration, setDuration] = useState('1'); 
  const [frequency, setFrequency] = useState('1'); 
  
  // --- HATIRLATICI ---
  const [reminderOn, setReminderOn] = useState(false);
  const [reminderDate, setReminderDate] = useState(''); // YYYY-AA-GG SS:DD

  // ⚠️ IP ADRESİNİ GÜNCELLE
  const API_URL = 'http://192.168.1.4:5000/treatments'; 

  const frequencyOptions: Option[] = [
    { label: 'Günde 1 Kez', value: '1' },
    { label: 'Günde 2 Kez (Sabah - Akşam)', value: '2' },
    { label: 'Günde 3 Kez', value: '3' },
    { label: '2 Günde 1 Kez', value: '0.5' },
  ];

  // Tarih Formatlayıcı
  const formatInputDate = (text: string) => {
    let cleaned = text.replace(/[^0-9]/g, '');
    if (cleaned.length > 4) cleaned = cleaned.slice(0, 4) + '-' + cleaned.slice(4);
    if (cleaned.length > 7) cleaned = cleaned.slice(0, 7) + '-' + cleaned.slice(7);
    if (cleaned.length > 10) cleaned = cleaned.slice(0, 10);
    return cleaned;
  };

  // --- AKILLI HATIRLATMA HESAPLAYICI ---
  const setQuickReminder = (type: string) => {
    const now = new Date();
    let targetDate = new Date();

    if (type === 'morning') {
      // Yarın Sabah 08:00
      targetDate.setDate(now.getDate() + 1);
      targetDate.setHours(8, 0, 0, 0);
    } else if (type === 'evening') {
      // Bu Akşam 20:00 (Eğer saat 20'yi geçtiyse yarına at)
      targetDate.setHours(20, 0, 0, 0);
      if (targetDate < now) {
        targetDate.setDate(now.getDate() + 1);
      }
    } else if (type === '3hours') {
      // 3 Saat Sonra
      targetDate.setHours(now.getHours() + 3);
    } else if (type === '5hours') {
      // 5 Saat Sonra
      targetDate.setHours(now.getHours() + 5);
    }

    // Format: YYYY-AA-GG HH:MM
    const isoString = targetDate.toISOString(); // 2023-10-25T14:30:00.000Z
    const datePart = isoString.split('T')[0];
    const timePart = targetDate.toTimeString().split(' ')[0].substring(0, 5); // 14:30
    
    setReminderDate(`${datePart} ${timePart}`);
  };

  const generatePlanDescription = () => {
    const freqLabel = frequencyOptions.find(opt => opt.value === frequency)?.label;
    return `${duration} gün boyunca, ${freqLabel} uygulanacak.`;
  };

  const handleSave = async () => {
    if (!medName || !date) {
      Alert.alert('Eksik Bilgi', 'İlaç adı ve başlangıç tarihi zorunludur.');
      return;
    }
    
    if (reminderOn && !reminderDate) {
        Alert.alert('Eksik Bilgi', 'Hatırlatıcı açık ama tarih seçilmedi.');
        return;
    }

    const planSummary = generatePlanDescription();
    const finalDescription = `PLAN: ${planSummary}`;

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          animal_id: animal_id,
          medication_name: medName,
          description: finalDescription, 
          vet_notes: vetNotes,
          treatment_date: date,
          reminder_date: reminderOn ? reminderDate : null 
        })
      });

      if (response.ok) {
        Alert.alert('Başarılı', `Tedavi Planlandı!\n\n${planSummary}`, [{ text: 'Tamam', onPress: () => router.back() }]);
      } else {
        Alert.alert('Hata', 'Kaydedilemedi.');
      }
    } catch (error) {
      Alert.alert('Bağlantı Hatası', 'Sunucuya ulaşılamadı.');
    }
  };

  const changeDuration = (amount: number) => {
    const current = parseInt(duration) || 0;
    const newValue = Math.max(1, current + amount);
    setDuration(String(newValue));
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{flex:1}}>
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.header}>Tedavi Planlayıcı</Text>

      <Text style={styles.label}>İlaç / Tedavi Adı *</Text>
      <TextInput style={styles.input} placeholder="Örn: Antibiyotik X" value={medName} onChangeText={setMedName} />

      <Text style={styles.label}>Başlangıç Tarihi *</Text>
      <TextInput 
        style={styles.input} 
        value={date} 
        onChangeText={(text) => setDate(formatInputDate(text))} 
        keyboardType="numeric" maxLength={10} 
      />

      {/* PLANLAMA KUTUSU */}
      <View style={styles.planBox}>
        <Text style={styles.sectionTitle}>📅 Uygulama Planı</Text>
        <CustomDropdown label="Uygulama Sıklığı" options={frequencyOptions} selectedValue={frequency} onSelect={setFrequency} />

        <Text style={styles.label}>Kaç Gün Sürecek?</Text>
        <View style={styles.durationRow}>
          <TouchableOpacity onPress={() => changeDuration(-1)} style={styles.counterBtn}><Text style={styles.counterText}>-</Text></TouchableOpacity>
          <TextInput style={styles.durationInput} value={duration} onChangeText={setDuration} keyboardType="numeric" textAlign="center"/>
          <TouchableOpacity onPress={() => changeDuration(1)} style={styles.counterBtn}><Text style={styles.counterText}>+</Text></TouchableOpacity>
          <Text style={{marginLeft: 10, fontWeight:'bold', color:'#555'}}>GÜN</Text>
        </View>

        <View style={styles.summaryBox}>
          <Text style={styles.summaryTitle}>📝 Plan Özeti:</Text>
          <Text style={styles.summaryText}>{generatePlanDescription()}</Text>
        </View>
      </View>

      {/* --- AKILLI HATIRLATICI --- */}
      <View style={[styles.reminderContainer, reminderOn && styles.reminderContainerActive]}>
        <TouchableOpacity style={styles.switchRow} onPress={() => setReminderOn(!reminderOn)} activeOpacity={0.8}>
          <View>
             <Text style={styles.reminderLabel}>🔔 Hatırlatıcı Ekle</Text>
             <Text style={styles.hintText}>{reminderOn ? 'Açık' : 'Kapalı'}</Text>
          </View>
          <Switch
            trackColor={{ false: "#767577", true: "#e74c3c" }}
            thumbColor={reminderOn ? "#fff" : "#f4f3f4"}
            onValueChange={setReminderOn}
            value={reminderOn}
          />
        </TouchableOpacity>

        {reminderOn && (
          <View style={styles.reminderInputBox}>
            <View style={styles.divider} />
            <Text style={styles.subLabel}>Hızlı Seçim:</Text>
            
            {/* HIZLI BUTONLAR */}
            <View style={styles.quickBtnContainer}>
                <TouchableOpacity style={styles.quickBtn} onPress={() => setQuickReminder('3hours')}><Text style={styles.quickBtnText}>+3 Saat</Text></TouchableOpacity>
                <TouchableOpacity style={styles.quickBtn} onPress={() => setQuickReminder('5hours')}><Text style={styles.quickBtnText}>+5 Saat</Text></TouchableOpacity>
                <TouchableOpacity style={styles.quickBtn} onPress={() => setQuickReminder('morning')}><Text style={styles.quickBtnText}>Sabah 08:00</Text></TouchableOpacity>
                <TouchableOpacity style={styles.quickBtn} onPress={() => setQuickReminder('evening')}><Text style={styles.quickBtnText}>Akşam 20:00</Text></TouchableOpacity>
            </View>

            <Text style={[styles.subLabel, {marginTop:10}]}>Seçilen Tarih & Saat:</Text>
            <TextInput 
              style={styles.inputWhite} 
              placeholder="YYYY-AA-GG HH:MM" 
              value={reminderDate} 
              onChangeText={setReminderDate} 
            />
          </View>
        )}
      </View>

      <Text style={styles.label}>Veteriner Notları</Text>
      <TextInput style={[styles.input, { height: 60 }]} placeholder="Notlar..." value={vetNotes} onChangeText={setVetNotes} multiline />

      <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
        <Text style={styles.saveButtonText}>KAYDET VE PLANLA</Text>
      </TouchableOpacity>
      
      <View style={{height: 50}} />
    </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 20, backgroundColor: '#fff' },
  header: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, textAlign: 'center', color: '#2c3e50' },
  label: { fontSize: 16, fontWeight: '600', marginBottom: 5, marginTop: 15, color: '#34495e' },
  input: { borderWidth: 1, borderColor: '#ddd', padding: 12, borderRadius: 8, backgroundColor: '#f9f9f9', fontSize: 16 },
  inputWhite: { borderWidth: 1, borderColor: '#e74c3c', padding: 12, borderRadius: 8, backgroundColor: '#fff', fontSize: 18, fontWeight:'bold', color: '#2c3e50' },
  
  planBox: { backgroundColor: '#f0f4f8', padding: 15, borderRadius: 12, marginTop: 15, borderWidth: 1, borderColor: '#dce4ec' },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#2980b9', marginBottom: 10 },
  dropdownContainer: { marginBottom: 15 },
  dropdownButton: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#bdc3c7' },
  dropdownButtonText: { fontSize: 16, color: '#2c3e50' },
  arrow: { fontSize: 14, color: '#7f8c8d' },
  dropdownList: { backgroundColor: '#fff', marginTop: 5, borderRadius: 8, borderWidth: 1, borderColor: '#bdc3c7' },
  dropdownItem: { padding: 12, borderBottomWidth: 1, borderBottomColor: '#ecf0f1', flexDirection: 'row', justifyContent: 'space-between' },
  dropdownItemText: { fontSize: 16, color: '#34495e' },
  check: { color: '#27ae60', fontWeight: 'bold' },
  durationRow: { flexDirection: 'row', alignItems: 'center' },
  counterBtn: { backgroundColor: '#bdc3c7', width: 40, height: 40, justifyContent: 'center', alignItems: 'center', borderRadius: 8 },
  counterText: { fontSize: 24, fontWeight: 'bold', color: '#fff' },
  durationInput: { backgroundColor: '#fff', width: 60, height: 40, textAlign: 'center', marginHorizontal: 10, borderRadius: 8, borderWidth: 1, borderColor: '#bdc3c7', fontSize: 18, fontWeight: 'bold' },
  summaryBox: { marginTop: 15, padding: 10, backgroundColor: '#e8f6f3', borderRadius: 8, borderLeftWidth: 4, borderLeftColor: '#27ae60' },
  summaryTitle: { fontWeight: 'bold', color: '#16a085', marginBottom: 2 },
  summaryText: { color: '#2c3e50', fontSize: 15 },

  reminderContainer: { marginTop: 20, backgroundColor: '#fdf2f0', padding: 15, borderRadius: 12, borderWidth: 1, borderColor: '#fadbd8' },
  reminderContainerActive: { backgroundColor: '#fff5f5', borderColor: '#e74c3c', borderWidth: 1.5 },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  reminderLabel: { fontSize: 16, fontWeight: 'bold', color: '#c0392b' },
  hintText: { fontSize: 12, color: '#95a5a6' },
  reminderInputBox: { marginTop: 10 },
  divider: { height: 1, backgroundColor: '#fadbd8', marginBottom: 10 },
  subLabel: { fontSize: 14, color: '#c0392b', marginBottom: 5, fontWeight: 'bold' },
  
  // Hızlı Butonlar
  quickBtnContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 10 },
  quickBtn: { backgroundColor: '#e74c3c', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 20 },
  quickBtnText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },

  saveButton: { backgroundColor: '#e74c3c', padding: 15, borderRadius: 10, marginTop: 30, alignItems: 'center', elevation: 3 },
  saveButtonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
});