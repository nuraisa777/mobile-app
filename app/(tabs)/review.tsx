import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, FlatList, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import axios from 'axios';

const API_BASE = "http://192.168.100.5:5000/api";

// THIS LINE IS CRUCIAL - MUST BE 'export default'
export default function ReviewScreen() {
  const { items } = useLocalSearchParams();
  const router = useRouter();
  const [scannedItems, setScannedItems] = useState<any[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (items) {
      setScannedItems(JSON.parse(items as string));
    }
  }, [items]);

  const updateItem = (index: number, field: string, value: string) => {
    const newList = [...scannedItems];
    newList[index][field] = value;
    setScannedItems(newList);
  };

  const removeItem = (index: number) => {
    setScannedItems(scannedItems.filter((_, i) => i !== index));
  };

  const handleConfirm = async () => {
    if (scannedItems.length === 0) return;
    setIsSaving(true);
    try {
      const invRes = await axios.get(`${API_BASE}/ingredients`);
      const currentInventory = invRes.data;

      for (const item of scannedItems) {
        const existing = currentInventory.find(
          (inv: any) => inv.name.toLowerCase().trim() === item.name.toLowerCase().trim()
        );

        if (existing) {
          const newQty = Number(existing.quantity) + Number(item.quantity);
          await axios.put(`${API_BASE}/ingredients/${existing._id}`, { quantity: newQty });
        } else {
          await axios.post(`${API_BASE}/ingredients`, {
            name: item.name.toLowerCase().trim(),
            quantity: Number(item.quantity)
          });
        }
      }

      Alert.alert("Updated", "Stock successfully updated!", [
        { text: "OK", onPress: () => router.push('/two') }
      ]);
    } catch (error) {
      Alert.alert("Error", "Could not update inventory.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="black" />
        </TouchableOpacity>
        <Text style={styles.title}>Review Scanned Items</Text>
      </View>

      <FlatList
        data={scannedItems}
        keyExtractor={(_, index) => index.toString()}
        renderItem={({ item, index }) => (
          <View style={styles.card}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>ITEM NAME</Text>
              <TextInput
                style={styles.input}
                value={item.name}
                onChangeText={(text) => updateItem(index, 'name', text)}
              />
            </View>
            <View style={{ width: 60, marginLeft: 10 }}>
              <Text style={styles.label}>QTY</Text>
              <TextInput
                style={[styles.input, { color: '#0984e3' }]}
                value={item.quantity.toString()}
                keyboardType="numeric"
                onChangeText={(text) => updateItem(index, 'quantity', text)}
              />
            </View>
            <TouchableOpacity onPress={() => removeItem(index)} style={styles.deleteBtn}>
              <Ionicons name="trash" size={20} color="#d63031" />
            </TouchableOpacity>
          </View>
        )}
      />

      <View style={styles.footer}>
        <TouchableOpacity 
          style={[styles.confirmBtn, isSaving && { opacity: 0.7 }]} 
          onPress={handleConfirm}
          disabled={isSaving}
        >
          {isSaving ? <ActivityIndicator color="white" /> : <Text style={styles.confirmText}>ADD TO INVENTORY</Text>}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f6fa' },
  header: { flexDirection: 'row', alignItems: 'center', padding: 20, backgroundColor: 'white' },
  title: { fontSize: 20, fontWeight: 'bold', marginLeft: 15 },
  card: { flexDirection: 'row', backgroundColor: 'white', margin: 10, padding: 15, borderRadius: 12, alignItems: 'center' },
  label: { fontSize: 10, color: '#b2bec3', fontWeight: 'bold' },
  input: { fontSize: 16, fontWeight: '600', marginTop: 2 },
  deleteBtn: { marginLeft: 15 },
  footer: { padding: 20, backgroundColor: 'white' },
  confirmBtn: { backgroundColor: '#0984e3', padding: 18, borderRadius: 12, alignItems: 'center' },
  confirmText: { color: 'white', fontWeight: 'bold', fontSize: 16 }
});