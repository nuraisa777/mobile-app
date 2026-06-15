import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, FlatList, TouchableOpacity, SafeAreaView, Platform, StatusBar } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import axios from 'axios';

const API_BASE = "http://192.168.100.5:5000/api";

export default function NotificationsScreen() {
  const router = useRouter();
  const [alerts, setAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAlerts();
  }, []);

  const fetchAlerts = async () => {
    try {
      const res = await axios.get(`${API_BASE}/ingredients`);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const limit = new Date();
      limit.setDate(today.getDate() + 3);

      const categorizedAlerts = res.data
        .filter((i: any) => {
          const isLow = i.quantity <= (i.minThreshold || 5);
          const exp = i.expiryDate ? new Date(i.expiryDate) : null;
          const isExpiring = exp && exp <= limit && exp >= today;
          return isLow || isExpiring;
        })
        .map((i: any) => {
          const exp = i.expiryDate ? new Date(i.expiryDate) : null;
          let urgency = 'low';
          let message = `Stock is low (${i.quantity} left)`;

          if (i.quantity <= 0) {
            urgency = 'critical';
            message = 'Completely out of stock!';
          } else if (exp && exp <= today) {
            urgency = 'critical';
            message = 'Expired today!';
          } else if (exp && exp <= limit) {
            urgency = 'warning';
            const days = Math.ceil((exp.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
            message = `Expiring in ${days} ${days === 1 ? 'day' : 'days'}`;
          }

          return { ...i, urgency, smartMessage: message };
        })
        .sort((a: any, b: any) => (a.urgency === 'critical' ? -1 : 1));

      setAlerts(categorizedAlerts);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'critical': return '#d63031';
      case 'warning': return '#f39c12';
      default: return '#0984e3';
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={28} color="#2d3436" />
        </TouchableOpacity>
        <View>
          <Text style={styles.title}>Smart Alerts</Text>
          <Text style={styles.subtitle}>{alerts.length} items need attention</Text>
        </View>
      </View>

      <FlatList
        data={alerts}
        keyExtractor={(item) => item._id}
        contentContainerStyle={{ padding: 20 }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <View style={styles.emptyIconCircle}>
              <Ionicons name="checkmark-done" size={50} color="#00b894" />
            </View>
            <Text style={styles.emptyTitle}>All Clear!</Text>
            <Text style={styles.emptyText}>Your inventory is healthy and stocked.</Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity 
            style={[styles.alertCard, { borderLeftColor: getUrgencyColor(item.urgency) }]}
            onPress={() => router.push({ 
                pathname: '/edit', 
                params: { id: item._id, name: item.name, quantity: item.quantity } 
            })}
          >
            <View style={styles.cardContent}>
              <View style={[styles.statusIndicator, { backgroundColor: getUrgencyColor(item.urgency) }]} />
              <View style={{ flex: 1 }}>
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.itemMsg}>{item.smartMessage}</Text>
              </View>
              <View style={styles.actionArea}>
                <Ionicons name="cart-outline" size={20} color={getUrgencyColor(item.urgency)} />
                <Text style={[styles.restockText, { color: getUrgencyColor(item.urgency) }]}>RESTOCK</Text>
              </View>
            </View>
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fd' },
  header: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    paddingHorizontal: 20, 
    paddingTop: Platform.OS === 'android' ? 40 : 10,
    paddingBottom: 20,
    backgroundColor: '#FFF'
  },
  backBtn: { marginRight: 15, padding: 5 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#2d3436' },
  subtitle: { fontSize: 14, color: '#b2bec3' },
  
  alertCard: { 
    backgroundColor: 'white', 
    marginBottom: 12, 
    borderRadius: 20, 
    padding: 16,
    borderLeftWidth: 6,
    // Soft Shadow
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  cardContent: { flexDirection: 'row', alignItems: 'center' },
  statusIndicator: { width: 8, height: 8, borderRadius: 4, marginRight: 10 },
  itemName: { fontSize: 17, fontWeight: '700', color: '#2d3436', textTransform: 'capitalize' },
  itemMsg: { color: '#636e72', fontSize: 13, marginTop: 2 },
  
  actionArea: { alignItems: 'center', justifyContent: 'center', paddingLeft: 10 },
  restockText: { fontSize: 10, fontWeight: 'bold', marginTop: 4 },

  empty: { alignItems: 'center', justifyContent: 'center', marginTop: 100 },
  emptyIconCircle: { 
    width: 100, height: 100, borderRadius: 50, 
    backgroundColor: '#e3fcef', justifyContent: 'center', alignItems: 'center', marginBottom: 20 
  },
  emptyTitle: { fontSize: 20, fontWeight: 'bold', color: '#2d3436' },
  emptyText: { color: '#b2bec3', marginTop: 8, textAlign: 'center', paddingHorizontal: 40 }
});