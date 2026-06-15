import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, Alert, ScrollView, Platform } from 'react-native';
import { useRouter } from 'expo-router'; 
import axios from 'axios';

const API_BASE = "http://192.168.100.5:5000/api";

export default function AddScreen() {
  const router = useRouter(); 
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [expiry, setExpiry] = useState('');

  const handleAdd = async () => {
    if (!name || !quantity) {
      return Alert.alert("Error", "Please enter at least Name and Quantity");
    }

    try {
      const response = await axios.post(`${API_BASE}/ingredients`, {
        name: name.toLowerCase(),
        quantity: Number(quantity),
        expiryDate: expiry
      });

      if (response.status === 201) {
        Alert.alert("Success", `${name} added!`, [
          { 
            text: "OK", 
            onPress: () => router.push('/') 
          }
        ]);
        setName('');
        setQuantity('');
        setExpiry('');
      }
    } catch (error) {
      console.error(error);
      Alert.alert("Connection Error", "Is the server running?");
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Simplified Header without Back Button */}
      <View style={styles.header}>
        <Text style={styles.subHeader}>Inventory</Text>
        <Text style={styles.title}>Add Item</Text>
      </View>

      <View style={styles.card}>
        <View style={styles.inputGroup}>
            <Text style={styles.label}>ITEM NAME</Text>
            <TextInput 
              style={styles.input} 
              placeholder="e.g. Noodles" 
              placeholderTextColor="#b2bec3"
              value={name} 
              onChangeText={setName} 
            />
        </View>
        
        <View style={styles.inputGroup}>
            <Text style={styles.label}>QUANTITY</Text>
            <TextInput 
              style={styles.input} 
              placeholder="0" 
              placeholderTextColor="#b2bec3"
              value={quantity} 
              onChangeText={setQuantity} 
              keyboardType="numeric" 
            />
        </View>

        <View style={styles.inputGroup}>
            <Text style={styles.label}>EXPIRY DATE (YYYY-MM-DD)</Text>
            <TextInput 
              style={styles.input} 
              placeholder="2024-12-31" 
              placeholderTextColor="#b2bec3"
              value={expiry} 
              onChangeText={setExpiry} 
            />
        </View>

        <TouchableOpacity style={styles.btn} onPress={handleAdd}>
          <Text style={styles.btnText}>SAVE TO INVENTORY</Text>
        </TouchableOpacity>

        {/* This serves as your primary exit button */}
        <TouchableOpacity 
          style={styles.cancelBtn} 
          onPress={() => router.push('/')}
        >
          <Text style={styles.cancelBtnText}>Discard Changes</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.tipBox}>
        <Text style={styles.tipText}>
          💡 Adding an expiry date helps us notify you before items go bad.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f6fa', padding: 25 },
  header: { marginTop: Platform.OS === 'android' ? 40 : 20, marginBottom: 30 },
  subHeader: { fontSize: 12, color: '#b2bec3', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1 },
  title: { fontSize: 32, fontWeight: 'bold', color: '#2d3436' },
  
  card: { backgroundColor: '#FFF', padding: 24, borderRadius: 24, elevation: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10 },
  inputGroup: { marginBottom: 20 },
  label: { fontSize: 10, fontWeight: 'bold', color: '#b2bec3', marginBottom: 8, letterSpacing: 1 },
  input: { backgroundColor: '#f1f2f6', padding: 15, borderRadius: 12, fontSize: 16, color: '#2d3436' },
  
  btn: { backgroundColor: '#0984e3', padding: 18, borderRadius: 16, alignItems: 'center', marginTop: 10, elevation: 3 },
  btnText: { color: 'white', fontWeight: 'bold', fontSize: 16, letterSpacing: 0.5 },
  
  cancelBtn: { marginTop: 20, padding: 10, alignItems: 'center' },
  cancelBtnText: { color: '#d63031', fontSize: 14, fontWeight: 'bold' },

  tipBox: { marginTop: 30, padding: 15, backgroundColor: '#e1f5fe', borderRadius: 16, borderStyle: 'dashed', borderWidth: 1, borderColor: '#0984e3' },
  tipText: { textAlign: 'center', fontSize: 12, color: '#0984e3', fontWeight: '500' }
});