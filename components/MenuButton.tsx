import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';

// MenuButton için tip tanımı
type MenuButtonProps = {
  title: string;
  onPress: () => void; // onPress bir fonksiyondur ve geriye bir şey döndürmez
};

export default function MenuButton({ title, onPress }: MenuButtonProps) {
  return (
    <TouchableOpacity style={styles.button} onPress={onPress}>
      <Text style={styles.text}>{title}</Text>
    </TouchableOpacity>
  );
}

// ... styles kısmı aynı kalacak ...
const styles = StyleSheet.create({
  button: {
    backgroundColor: '#3498db', // Mavi tonu
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 10,
    marginBottom: 12, // Butonlar arası boşluk
    alignItems: 'center',
    
    // Gölge Efektleri
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3, // Android için gölge
  },
  text: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});