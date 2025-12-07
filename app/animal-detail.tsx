import React from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';

export default function AnimalDetailScreen() {
  const router = useRouter();
  
  // Listeden gönderilen tüm bilgileri yakala
  const params = useLocalSearchParams(); 
  
  const { id, ear_tag_number, name, breed, gender, birth_date, status, notes } = params;

  // --- 1. TARİH DÜZELTME FONKSİYONU (YENİ) ---
  const formatDate = (dateString: any) => {
    if (!dateString) return '-';
    // Gelen "2023-01-14T21:00:00.000Z" yazısını 'T' harfinden ikiye bölüp ilk parçayı alıyoruz.
    // Sonuç: "2023-01-14"
    return String(dateString).split('T')[0];
  };

  // --- 2. YAŞ HESAPLAMA FONKSİYONU ---
  const calculateAge = (dateString: any) => {
    if (!dateString) return 'Bilinmiyor';
    const birth = new Date(dateString);
    const now = new Date();
    
    let age = now.getFullYear() - birth.getFullYear();
    const m = now.getMonth() - birth.getMonth();
    
    if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) {
      age--;
    }

    if (age === 0) {
      const months = (now.getFullYear() - birth.getFullYear()) * 12 + (now.getMonth() - birth.getMonth());
      return `${months} Aylık`;
    }

    return `${age} Yaşında`;
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      
      {/* ÜST KART (Profil Özeti) */}
      <View style={[styles.profileCard, gender === 'male' ? styles.blueBorder : styles.pinkBorder]}>
        <Text style={styles.emoji}>{gender === 'male' ? '🐂' : '🐮'}</Text>
        <Text style={styles.name}>{name || 'İsimsiz'}</Text>
        <Text style={styles.tag}>{ear_tag_number}</Text>
        
        <View style={[styles.statusBadge, status === 'sick' ? styles.bgRed : styles.bgGreen]}>
          <Text style={styles.statusText}>
            {status === 'sick' ? 'HASTA ⚠️' : 'SAĞLIKLI ✅'}
          </Text>
        </View>
      </View>

      {/* DETAY BİLGİLERİ (Izgara Görünümü) */}
      <View style={styles.infoContainer}>
        <View style={styles.infoBox}>
          <Text style={styles.infoLabel}>Irk</Text>
          <Text style={styles.infoValue}>{breed || '?'}</Text>
        </View>
        <View style={styles.infoBox}>
          <Text style={styles.infoLabel}>Cinsiyet</Text>
          <Text style={styles.infoValue}>{gender === 'male' ? 'Erkek' : 'Dişi'}</Text>
        </View>
        <View style={styles.infoBox}>
          <Text style={styles.infoLabel}>Yaş</Text>
          <Text style={styles.infoValue}>{calculateAge(birth_date)}</Text>
        </View>
        <View style={styles.infoBox}>
          <Text style={styles.infoLabel}>Doğum T.</Text>
          {/* Burada yeni fonksiyonumuzu kullanıyoruz */}
          <Text style={styles.infoValue}>{formatDate(birth_date)}</Text>
        </View>
      </View>

      {/* İŞLEM MENÜSÜ */}
      <Text style={styles.sectionTitle}>İşlemler</Text>

      {/* Aşılar Butonu - GÜNCELLENDİ ✅ */}
      <TouchableOpacity 
        style={styles.menuButton}
        onPress={() => router.push({
          pathname: '/vaccination-list',
          params: { animal_id: id, animal_name: name } // ID ve İsim gönderiyoruz
        })}
      >
        <Text style={styles.menuButtonText}>💉 Aşı Takibi</Text>
        <Text style={styles.arrow}>›</Text>
      </TouchableOpacity>

      {/* Tedaviler Butonu - AKTİF EDİLDİ ✅ */}
      <TouchableOpacity 
        style={styles.menuButton}
        onPress={() => router.push({
          pathname: '/treatment-list',
          params: { animal_id: id, animal_name: name }
        })}
      >
        <Text style={styles.menuButtonText}>💊 Tedaviler</Text>
        <Text style={styles.arrow}>›</Text>
      </TouchableOpacity>

      {/* Bilgileri Düzenle Butonu */}
      <TouchableOpacity 
        style={[styles.menuButton, styles.editButton]}
        onPress={() => router.push({
          pathname: '/edit-animal',
          params: { id, ear_tag_number, name, status, notes } 
        })}
      >
        <Text style={[styles.menuButtonText, { color: '#fff' }]}>✏️ Bilgileri Düzenle</Text>
      </TouchableOpacity>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: '#f5f6fa', padding: 20 },
  
  profileCard: {
    backgroundColor: '#fff', alignItems: 'center', padding: 20, borderRadius: 20,
    marginBottom: 20, borderWidth: 3,
    shadowColor: "#000", shadowOpacity: 0.1, shadowRadius: 10, elevation: 5,
  },
  blueBorder: { borderColor: '#54a0ff' },
  pinkBorder: { borderColor: '#ff9ff3' },
  emoji: { fontSize: 60, marginBottom: 10 },
  name: { fontSize: 24, fontWeight: 'bold', color: '#2c3e50' },
  tag: { fontSize: 18, color: '#7f8c8d', marginBottom: 10 },
  statusBadge: { paddingHorizontal: 15, paddingVertical: 5, borderRadius: 15 },
  bgRed: { backgroundColor: '#e74c3c' },
  bgGreen: { backgroundColor: '#27ae60' },
  statusText: { color: '#fff', fontWeight: 'bold' },

  infoContainer: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 20 },
  infoBox: {
    width: '48%', backgroundColor: '#fff', padding: 15, borderRadius: 12, marginBottom: 10,
    shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 5, elevation: 2,
  },
  infoLabel: { fontSize: 12, color: '#95a5a6', marginBottom: 5 },
  infoValue: { fontSize: 16, fontWeight: 'bold', color: '#2c3e50' },

  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#2c3e50', marginBottom: 10, marginLeft: 5 },

  menuButton: {
    backgroundColor: '#fff', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    padding: 20, borderRadius: 12, marginBottom: 10,
    shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 5, elevation: 2,
  },
  menuButtonText: { fontSize: 16, fontWeight: '600', color: '#2c3e50' },
  arrow: { fontSize: 20, color: '#bdc3c7', fontWeight: 'bold' },
  
  editButton: { backgroundColor: '#3498db', justifyContent: 'center' },
});