import React from 'react';
import { StyleSheet, Text, View, Image, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function ProfileScreen() {
  return (
    <ScrollView style={styles.container}>
      {/* ÜST BAŞLIK */}
      <View style={styles.header}>
        <View style={styles.avatarContainer}>
          <Text style={styles.avatarText}>Ç</Text>
        </View>
        <Text style={styles.name}>Çiftçi Ahmet</Text>
        <Text style={styles.farmName}>Yeşil Vadi Çiftliği 🌾</Text>
      </View>

      {/* MENÜ LİSTESİ */}
      <View style={styles.menuContainer}>
        
        <TouchableOpacity style={styles.menuItem} onPress={() => Alert.alert('Bilgi', 'Hesap ayarları yakında...')}>
          <View style={styles.menuIconBox}><Ionicons name="person" size={20} color="#3498db" /></View>
          <Text style={styles.menuText}>Hesap Bilgileri</Text>
          <Ionicons name="chevron-forward" size={20} color="#ccc" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuItem} onPress={() => Alert.alert('Bilgi', 'Çiftlik ayarları yakında...')}>
          <View style={styles.menuIconBox}><Ionicons name="leaf" size={20} color="#27ae60" /></View>
          <Text style={styles.menuText}>Çiftlik Ayarları</Text>
          <Ionicons name="chevron-forward" size={20} color="#ccc" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuItem} onPress={() => Alert.alert('Bilgi', 'Bildirim ayarları yakında...')}>
          <View style={styles.menuIconBox}><Ionicons name="notifications" size={20} color="#f39c12" /></View>
          <Text style={styles.menuText}>Bildirimler</Text>
          <Ionicons name="chevron-forward" size={20} color="#ccc" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuItem} onPress={() => Alert.alert('Bilgi', 'Yardım sayfası yakında...')}>
          <View style={styles.menuIconBox}><Ionicons name="help-circle" size={20} color="#8e44ad" /></View>
          <Text style={styles.menuText}>Yardım & Destek</Text>
          <Ionicons name="chevron-forward" size={20} color="#ccc" />
        </TouchableOpacity>

        {/* ÇIKIŞ YAP */}
        <TouchableOpacity style={[styles.menuItem, { marginTop: 20 }]} onPress={() => Alert.alert('Çıkış', 'Çıkış yapıldı!')}>
          <View style={[styles.menuIconBox, { backgroundColor: '#fadbd8' }]}><Ionicons name="log-out" size={20} color="#c0392b" /></View>
          <Text style={[styles.menuText, { color: '#c0392b' }]}>Çıkış Yap</Text>
        </TouchableOpacity>

      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f6fa' },
  header: { alignItems: 'center', padding: 40, backgroundColor: '#fff', marginBottom: 20 },
  avatarContainer: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#2c3e50', justifyContent: 'center', alignItems: 'center', marginBottom: 15 },
  avatarText: { fontSize: 36, color: '#fff', fontWeight: 'bold' },
  name: { fontSize: 22, fontWeight: 'bold', color: '#2c3e50' },
  farmName: { fontSize: 16, color: '#7f8c8d', marginTop: 5 },
  
  menuContainer: { paddingHorizontal: 20 },
  menuItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', padding: 15, borderRadius: 12, marginBottom: 10, elevation: 1 },
  menuIconBox: { width: 40, height: 40, borderRadius: 10, backgroundColor: '#ecf0f1', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  menuText: { flex: 1, fontSize: 16, fontWeight: '600', color: '#333' },
});