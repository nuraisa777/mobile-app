import React, { useState, useCallback } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, SafeAreaView, Platform, StatusBar } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useFocusEffect } from 'expo-router';
import axios from 'axios';

const API_BASE = "http://192.168.100.5:5000/api";

export default function HomeScreen() {
  const router = useRouter();
  const [stats, setStats] = useState({ total: 0, low: 0, expiring: 0 });

  const fetchData = async () => {
    try {
      const response = await axios.get(`${API_BASE}/ingredients`);
      const ingredients = response.data;
      
      const today = new Date();
      today.setHours(0,0,0,0);
      const limit = new Date();
      limit.setDate(today.getDate() + 3);

      setStats({
        total: ingredients.length,
        low: ingredients.filter((i: any) => i.quantity <= (i.minThreshold || 5)).length,
        expiring: ingredients.filter((i: any) => {
          if (!i.expiryDate) return false;
          const exp = new Date(i.expiryDate);
          return exp <= limit && exp >= today;
        }).length
      });
    } catch (error) { 
      console.error("Dashboard Fetch Error:", error); 
    }
  };

  useFocusEffect(useCallback(() => { fetchData(); }, []));

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      
      {/* UPDATED HEADER WITH NOTIFICATION BADGE */}
      <View style={styles.header}>
        <View>
          <Text style={styles.welcomeText}>Hello!</Text>
          <Text style={styles.title}>Pre-Purchase</Text>
        </View>
        
        <TouchableOpacity 
          style={styles.profileBtn} 
          onPress={() => router.push('/notifications' as any)}
        >
          <Ionicons name="notifications-outline" size={24} color="#2d3436" />
          
          {/* Red Badge logic: Show if low stock or expiring items exist */}
          {(stats.low > 0 || stats.expiring > 0) && (
            <View style={styles.notificationBadge}>
              <Text style={styles.badgeText}>{stats.low + stats.expiring}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionTitle}>Inventory Overview</Text>
        
        <View style={styles.statsGrid}>
          {/* TOTAL VARIETIES CARD */}
          <TouchableOpacity 
            style={[styles.card, { borderLeftColor: '#0984e3' }]} 
            onPress={() => router.push({ pathname: '/two', params: { filter: 'all' } })}
          >
            <View style={[styles.iconBox, { backgroundColor: '#e1f5fe' }]}>
              <Ionicons name="cube" size={22} color="#0984e3" />
            </View>
            <Text style={styles.cardValue}>{stats.total}</Text>
            <Text style={styles.cardLabel}>Items Tracked</Text>
          </TouchableOpacity>

          {/* LOW STOCK CARD */}
          <TouchableOpacity 
            style={[styles.card, { borderLeftColor: '#d63031' }]} 
            onPress={() => router.push({ pathname: '/two', params: { filter: 'low' } })}
          >
            <View style={[styles.iconBox, { backgroundColor: '#ffeaea' }]}>
              <Ionicons name="alert-circle" size={22} color="#d63031" />
            </View>
            <Text style={styles.cardValue}>{stats.low}</Text>
            <Text style={styles.cardLabel}>Low Stock</Text>
          </TouchableOpacity>

          {/* EXPIRING CARD */}
          <TouchableOpacity 
            style={[styles.wideCard, { borderLeftColor: '#f39c12' }]} 
            onPress={() => router.push({ pathname: '/two', params: { filter: 'expiring' } })}
          >
            <View style={styles.wideCardContent}>
                <View style={[styles.iconBox, { backgroundColor: '#fff4e6' }]}>
                  <Ionicons name="hourglass-outline" size={22} color="#f39c12" />
                </View>
                <View style={{marginLeft: 15}}>
                    <Text style={styles.cardValue}>{stats.expiring}</Text>
                    <Text style={styles.cardLabel}>Expiring within 72 hours</Text>
                </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#b2bec3" />
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Management</Text>
        
        <View style={styles.actionContainer}>
            <TouchableOpacity style={styles.actionButton} onPress={() => router.push('/add')}>
              <View style={[styles.actionIcon, {backgroundColor: '#00b894'}]}>
                <Ionicons name="add" size={24} color="white" />
              </View>
              <Text style={styles.actionText}>Add Item</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionButton} onPress={() => router.push('/scanner')}>
              <View style={[styles.actionIcon, {backgroundColor: '#6c5ce7'}]}>
                <Ionicons name="scan" size={24} color="white" />
              </View>
              <Text style={styles.actionText}>Scan Receipt</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionButton} onPress={() => router.push('/history')}>
              <View style={[styles.actionIcon, {backgroundColor: '#fab1a0'}]}>
                <Ionicons name="time" size={24} color="white" />
              </View>
              <Text style={styles.actionText}>History</Text>
            </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f6fa' },
  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    paddingHorizontal: 25, 
    paddingTop: Platform.OS === 'android' ? 45 : 10, 
    paddingBottom: 20 
  },
  welcomeText: { fontSize: 14, color: '#b2bec3', fontWeight: 'bold', textTransform: 'uppercase' },
  title: { fontSize: 32, fontWeight: 'bold', color: '#2d3436' },
  profileBtn: { 
    width: 45, 
    height: 45, 
    borderRadius: 22.5, 
    backgroundColor: 'white', 
    justifyContent: 'center', 
    alignItems: 'center', 
    elevation: 2, 
    shadowOpacity: 0.1, 
    shadowRadius: 5,
    position: 'relative' // Required for absolute badge positioning
  },
  notificationBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    backgroundColor: '#d63031',
    width: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'white',
  },
  badgeText: {
    color: 'white',
    fontSize: 8,
    fontWeight: 'bold',
  },
  content: { paddingHorizontal: 20 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#2d3436', marginTop: 10, marginBottom: 15 },
  
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  card: { 
    width: '47%', 
    padding: 16, 
    borderRadius: 24, 
    backgroundColor: '#FFF', 
    marginBottom: 15, 
    elevation: 4, 
    shadowColor: '#000', 
    shadowOpacity: 0.05, 
    shadowRadius: 10,
    borderLeftWidth: 5 
  },
  wideCard: { 
    width: '100%', 
    padding: 16, 
    borderRadius: 24, 
    backgroundColor: '#FFF', 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between',
    elevation: 4, 
    shadowOpacity: 0.05,
    borderLeftWidth: 5,
    marginBottom: 25
  },
  wideCardContent: { flexDirection: 'row', alignItems: 'center' },
  iconBox: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  cardValue: { fontSize: 24, fontWeight: 'bold', color: '#2d3436', marginTop: 8 },
  cardLabel: { fontSize: 12, color: '#b2bec3', fontWeight: '600' },
  
  actionContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 30 },
  actionButton: { alignItems: 'center', width: '30%' },
  actionIcon: { width: 60, height: 60, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginBottom: 8, elevation: 3 },
  actionText: { fontSize: 12, fontWeight: 'bold', color: '#636e72' }
});