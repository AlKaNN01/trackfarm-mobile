import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

// 1. BURASI YENİ: Gelen verilerin ne olduğunu tanımlıyoruz
type StatCardProps = {
  title: string;  // title bir yazıdır
  count: number;  // count bir sayıdır
  color: string;  // color bir yazıdır (Örn: '#ff0000')
};

// 2. BURASI DEĞİŞTİ: Tanımladığımız tipi buraya ekliyoruz (: StatCardProps)
export default function StatCard({ title, count, color }: StatCardProps) {
  return (
    <View style={[styles.card, { borderLeftColor: color }]}>
      <Text style={styles.countText} selectionColor={color}>
        {count}
      </Text>
      <Text style={styles.titleText}>{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    width: '48%', 
    padding: 15,
    borderRadius: 12,
    borderLeftWidth: 5, 
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3, 
    marginBottom: 10,
  },
  countText: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 5,
    color: '#2c3e50',
  },
  titleText: {
    fontSize: 14,
    color: '#7f8c8d',
    fontWeight: '600',
  },
});