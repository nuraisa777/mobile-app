import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, FlatList, TouchableOpacity, TextInput, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';

const API_BASE = "http://192.168.100.5:5000/api";

interface PriceEntry {
  _id: string;
  ingredientName: string;
  storeName: string;
  price: number;
  date: string;
}

export default function SmartPriceScreen() {
  const { name } = useLocalSearchParams();
  const router = useRouter();
  
  const [history, setHistory] = useState<PriceEntry[]>([]);
  const [store, setStore] = useState('');
  const [price, setPrice] = useState('');

  const fetchHistory = async () => {
    if (!name) return;
    try {
      const res = await axios.get(`${API_BASE}/prices/${name}`);
      setHistory(res.data);
    } catch (e) {
      console.error("Fetch Error:", e);
    }
  };

  useEffect(() => { fetchHistory(); }, [name]);

  const getBestPrice = (): PriceEntry | null => {
    if (history.length === 0) return null;
    return history.reduce((min, p) => p.price < min.price ? p : min, history[0]);
  };

  const getPriceTrend = () => {
    if (history.length < 2) return { status: 'Stable', color: '#636e72', icon: 'remove-outline' as const };
    const latest = history[0].price;
    const previous = history[1].price;
    if (latest < previous) return { status: 'Dropping', color: '#00b894', icon: 'trending-down' as const };
    if (latest > previous) return { status: 'Rising', color: '#d63031', icon: 'trending-up' as const };
    return { status: 'Stable', color: '#636e72', icon: 'remove-outline' as const };
  };

  const bestDeal = getBestPrice();
  const trend = getPriceTrend();

  const handleLogPrice = async () => {
    if (!store || !price) {
      Alert.alert("Missing Info", "Please enter store name and price.");
      return;
    }
    try {
      await axios.post(`${API_BASE}/prices`, { 
        ingredientName: name, 
        storeName: store, 
        price: Number(price) 
      });
      setStore('');
      setPrice('');
      fetchHistory();
    } catch (e) {
      Alert.alert("Error", "Could not save price log.");
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#2d3436" />
        </TouchableOpacity>
        <View>
            <Text style={styles.subHeader}>Price Analysis</Text>
            <Text style={styles.header}>{name}</Text>
        </View>
      </View>

      {/* SMART INSIGHT CARD */}
      {history.length > 0 ? (
        <View style={styles.insightCard}>
          <View style={styles.insightRow}>
            <View>
              <Text style={styles.insightLabel}>CHEAPEST OPTION</Text>
              <Text style={styles.insightValue}>{bestDeal?.storeName}</Text>
              <Text style={styles.priceTag}>₱{bestDeal?.price.toFixed(2)}</Text>
            </View>
            <View style={{alignItems: 'flex-end'}}>
              <Text style={styles.insightLabel}>MARKET TREND</Text>
              <View style={[styles.trendBadge, {backgroundColor: trend.color + '20'}]}>
                 <Ionicons name={trend.icon} size={16} color={trend.color} />
                 <Text style={[styles.trendText, {color: trend.color}]}>{trend.status}</Text>
              </View>
            </View>
          </View>
        </View>
      ) : (
        <View style={styles.emptyInsight}>
          <Ionicons name="stats-chart-outline" size={24} color="#b2bec3" />
          <Text style={styles.emptyText}>No data for {name} yet.</Text>
        </View>
      )}

      {/* LOG INPUTS */}
      <View style={styles.inputCard}>
        <Text style={styles.inputTitle}>Add New Price Point</Text>
        <View style={styles.inputRow}>
            <TextInput 
                style={[styles.input, {flex: 2}]} 
                placeholder="Store Name" 
                value={store} 
                onChangeText={setStore} 
                placeholderTextColor="#b2bec3"
            />
            <TextInput 
                style={[styles.input, {flex: 1}]} 
                placeholder="Price" 
                value={price} 
                onChangeText={setPrice} 
                keyboardType="numeric" 
                placeholderTextColor="#b2bec3"
            />
            <TouchableOpacity style={styles.logBtn} onPress={handleLogPrice}>
                <Ionicons name="add" size={28} color="white" />
            </TouchableOpacity>
        </View>
      </View>

      <Text style={styles.listTitle}>Price History</Text>
      <FlatList 
        data={history} 
        keyExtractor={(item) => item._id}
        contentContainerStyle={{paddingBottom: 30}}
        renderItem={({item}) => {
          const isBest = item.price === bestDeal?.price;
          return (
            <View style={[styles.historyRow, isBest && styles.bestRowBorder]}>
              <View style={styles.historyMain}>
                <View style={styles.storeIcon}>
                    <Ionicons name="cart-outline" size={20} color="#636e72" />
                </View>
                <View>
                    <Text style={styles.storeText}>{item.storeName}</Text>
                    <Text style={styles.dateText}>{new Date(item.date).toLocaleDateString()}</Text>
                </View>
              </View>
              <View style={{alignItems: 'flex-end'}}>
                  <Text style={styles.historyPrice}>₱{item.price.toFixed(2)}</Text>
                  {isBest && <View style={styles.bestLabel}><Text style={styles.bestBadgeText}>BEST DEAL</Text></View>}
              </View>
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f6fa', padding: 20, paddingTop: 60 },
  headerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 25 },
  backButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'white', justifyContent: 'center', alignItems: 'center', marginRight: 15, elevation: 2, shadowColor: '#000', shadowOffset: {width:0, height:1}, shadowOpacity: 0.1, shadowRadius: 2 },
  subHeader: { fontSize: 12, color: '#b2bec3', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1 },
  header: { fontSize: 28, fontWeight: 'bold', color: '#2d3436', textTransform: 'capitalize' },
  
  // Insight Card
  insightCard: { backgroundColor: '#ffffff', padding: 20, borderRadius: 24, marginBottom: 25, elevation: 4, shadowColor: '#00b894', shadowOffset: {width:0, height:4}, shadowOpacity: 0.1, shadowRadius: 10, borderLeftWidth: 6, borderLeftColor: '#00b894' },
  insightRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  insightLabel: { color: '#636e72', fontSize: 10, fontWeight: 'bold', letterSpacing: 0.5 },
  insightValue: { color: '#2d3436', fontSize: 20, fontWeight: 'bold', marginTop: 4 },
  priceTag: { color: '#00b894', fontSize: 26, fontWeight: 'bold', marginTop: 2 },
  trendBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12, marginTop: 8 },
  trendText: { fontSize: 12, fontWeight: 'bold', marginLeft: 4 },
  emptyInsight: { padding: 30, alignItems: 'center', backgroundColor: '#dfe6e9', borderRadius: 24, marginBottom: 25, borderStyle: 'dashed', borderWidth: 1, borderColor: '#b2bec3' },
  emptyText: { color: '#636e72', marginTop: 10, fontWeight: '500' },

  // Inputs
  inputCard: { backgroundColor: 'white', padding: 15, borderRadius: 20, marginBottom: 25, elevation: 2 },
  inputTitle: { fontSize: 14, fontWeight: 'bold', color: '#2d3436', marginBottom: 12, marginLeft: 5 },
  inputRow: { flexDirection: 'row', gap: 10 },
  input: { backgroundColor: '#f1f2f6', padding: 12, borderRadius: 12, fontSize: 15, color: '#2d3436' },
  logBtn: { backgroundColor: '#0984e3', width: 50, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },

  // List
  listTitle: { fontSize: 18, fontWeight: 'bold', color: '#2d3436', marginBottom: 15 },
  historyRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, backgroundColor: '#FFF', borderRadius: 20, marginBottom: 12, elevation: 1 },
  historyMain: { flexDirection: 'row', alignItems: 'center' },
  storeIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#f1f2f6', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  bestRowBorder: { borderWidth: 2, borderColor: '#00b894' },
  storeText: { fontWeight: 'bold', fontSize: 16, color: '#2d3436' },
  dateText: { color: '#b2bec3', fontSize: 12, marginTop: 2 },
  historyPrice: { fontWeight: 'bold', fontSize: 17, color: '#2d3436' },
  bestLabel: { backgroundColor: '#00b894', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6, marginTop: 4 },
  bestBadgeText: { color: 'white', fontSize: 9, fontWeight: 'bold' }
});