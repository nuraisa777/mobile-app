import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView, Platform, KeyboardAvoidingView } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';

const API_BASE = "http://192.168.100.5:5000/api";

export default function EditScreen() {
  const params = useLocalSearchParams();
  const router = useRouter();

  const [name, setName] = useState(params.name?.toString() || "");
  const [quantity, setQuantity] = useState(params.quantity?.toString() || "");
  const [expiry, setExpiry] = useState(params.expiryDate?.toString() || "");
  const [store, setStore] = useState('');
  const [price, setPrice] = useState('');

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert("Error", "Item name cannot be empty.");
      return;
    }

    try {
      await axios.put(`${API_BASE}/ingredients/${params.id}`, { 
        name: name.toLowerCase(), 
        quantity: Number(quantity), 
        expiryDate: expiry 
      });
      
      if (store && price) {
        await axios.post(`${API_BASE}/prices`, { 
          ingredientName: name.toLowerCase(), 
          storeName: store, 
          price: Number(price) 
        });
      }

      Alert.alert("Success", "Inventory updated!", [
        { text: "OK", onPress: () => router.push('/two') }
      ]);
    } catch (e) { 
      console.error(e);
      Alert.alert("Error", "Failed to update item."); 
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === "ios" ? "padding" : "height"} 
      style={{flex: 1}}
    >
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* Header Section */}
        <View style={styles.headerContainer}>
          <Text style={styles.subHeader}>Management</Text>
          <Text style={styles.header}>Edit Details</Text>
        </View>

        {/* Card 1: Basic Info */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="cube-outline" size={20} color="#0984e3" />
            <Text style={styles.cardTitle}>Basic Details</Text>
          </View>

          <View style={styles.inputWrapper}>
            <Text style={styles.label}>ITEM NAME</Text>
            <TextInput 
              style={styles.input} 
              value={name} 
              onChangeText={setName} 
              placeholder="e.g. Chicken Breast"
              placeholderTextColor="#b2bec3"
            />
          </View>

          <View style={styles.row}>
            <View style={[styles.inputWrapper, { flex: 1, marginRight: 10 }]}>
              <Text style={styles.label}>QUANTITY</Text>
              <TextInput 
                style={styles.input} 
                value={quantity} 
                onChangeText={setQuantity} 
                keyboardType="numeric" 
              />
            </View>
            <View style={[styles.inputWrapper, { flex: 2 }]}>
              <Text style={styles.label}>EXPIRY (YYYY-MM-DD)</Text>
              <TextInput 
                style={styles.input} 
                value={expiry} 
                onChangeText={setExpiry} 
                placeholder="2024-12-31"
                placeholderTextColor="#b2bec3"
              />
            </View>
          </View>
        </View>

        {/* Card 2: Price Tracking */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="pricetag-outline" size={20} color="#00b894" />
            <Text style={styles.cardTitle}>Price Comparison Info</Text>
          </View>
          <Text style={styles.helperText}>Log today's price to track market trends.</Text>

          <TextInput 
            style={styles.input} 
            placeholder="Store Name (e.g. Walmart)" 
            value={store} 
            onChangeText={setStore} 
            placeholderTextColor="#b2bec3"
          />
          <TextInput 
            style={styles.input} 
            placeholder="Price Paid (₱)" 
            value={price} 
            onChangeText={setPrice} 
            keyboardType="numeric" 
            placeholderTextColor="#b2bec3"
          />
        </View>

        {/* Actions */}
        <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
          <Text style={styles.saveBtnText}>SAVE ALL CHANGES</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.cancelBtn} 
          onPress={() => router.push('/two')}
        >
          <Text style={styles.cancelBtnText}>Discard Changes</Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f6fa', paddingHorizontal: 20 },
  headerContainer: { marginTop: Platform.OS === 'android' ? 50 : 20, marginBottom: 25 },
  subHeader: { fontSize: 12, fontWeight: 'bold', color: '#b2bec3', textTransform: 'uppercase', letterSpacing: 1 },
  header: { fontSize: 32, fontWeight: 'bold', color: '#2d3436' },
  
  card: { 
    backgroundColor: '#FFF', 
    padding: 20, 
    borderRadius: 24, 
    marginBottom: 20, 
    elevation: 3, 
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 2 }, 
    shadowOpacity: 0.05, 
    shadowRadius: 10 
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  cardTitle: { fontSize: 16, fontWeight: 'bold', color: '#2d3436', marginLeft: 8 },
  helperText: { fontSize: 12, color: '#b2bec3', marginBottom: 15, marginTop: -10 },
  
  inputWrapper: { marginBottom: 15 },
  label: { fontSize: 10, fontWeight: 'bold', color: '#b2bec3', marginBottom: 6, letterSpacing: 0.5 },
  input: { 
    backgroundColor: '#f1f2f6', 
    padding: 14, 
    borderRadius: 12, 
    fontSize: 16, 
    color: '#2d3436',
    marginBottom: 10
  },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  
  saveBtn: { 
    backgroundColor: '#0984e3', 
    padding: 18, 
    borderRadius: 16, 
    alignItems: 'center', 
    marginTop: 10,
    elevation: 3,
    shadowColor: '#0984e3',
    shadowOpacity: 0.3,
    shadowRadius: 5
  },
  saveBtnText: { color: 'white', fontWeight: 'bold', fontSize: 16, letterSpacing: 0.5 },
  
  cancelBtn: { padding: 15, alignItems: 'center', marginTop: 5 },
  cancelBtnText: { color: '#d63031', fontWeight: 'bold', fontSize: 14 }
});