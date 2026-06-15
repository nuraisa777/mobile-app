import React, { useState, useCallback } from 'react';
import { StyleSheet, Text, View, FlatList, SafeAreaView, RefreshControl, Platform } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';

const API_BASE = "http://192.168.100.5:5000/api";

export default function HistoryScreen() {
  const [logs, setLogs] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const fetchLogs = async () => {
    setRefreshing(true);
    try {
      const response = await axios.get(`${API_BASE}/logs`);
      setLogs(response.data);
    } catch (e) {
      console.error("Fetch Logs Error:", e);
    } finally {
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchLogs();
    }, [])
  );

  const renderLogItem = ({ item }: any) => {
    const date = new Date(item.timestamp);
    const formattedDate = date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    const formattedTime = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    return (
      <View style={styles.logCard}>
        <View style={styles.iconCircle}>
          <Ionicons name="arrow-down-outline" size={20} color="#d63031" />
        </View>
        
        <View style={styles.logInfo}>
          <Text style={styles.itemName}>{item.itemName}</Text>
          <View style={styles.timeRow}>
            <Ionicons name="time-outline" size={12} color="#b2bec3" />
            <Text style={styles.timeText}>{formattedDate} • {formattedTime}</Text>
          </View>
        </View>

        <View style={styles.amountContainer}>
          <Text style={styles.amountText}>-{item.amount}</Text>
          <Text style={styles.unitText}>QTY</Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.subTitle}>Activity Log</Text>
        <Text style={styles.title}>Usage History</Text>
      </View>

      <FlatList
        data={logs}
        keyExtractor={(item: any) => item._id}
        renderItem={renderLogItem}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={fetchLogs} tintColor="#0984e3" />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconCircle}>
                <Ionicons name="receipt-outline" size={40} color="#b2bec3" />
            </View>
            <Text style={styles.emptyText}>No activity found</Text>
            <Text style={styles.emptySubText}>Deductions from your stock will appear here automatically.</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#f5f6fa', 
    paddingTop: Platform.OS === 'android' ? 40 : 0 
  },
  header: { 
    paddingHorizontal: 25, 
    paddingBottom: 20, 
    backgroundColor: '#f5f6fa' 
  },
  subTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#b2bec3',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  title: { 
    fontSize: 32, 
    fontWeight: 'bold', 
    color: '#2d3436',
    marginTop: 4 
  },
  listContent: { 
    paddingHorizontal: 20,
    paddingBottom: 100 
  },
  logCard: { 
    backgroundColor: '#FFF', 
    padding: 16, 
    borderRadius: 20, 
    flexDirection: 'row', 
    alignItems: 'center', 
    marginBottom: 12,
    elevation: 2, 
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 2 }, 
    shadowOpacity: 0.05, 
    shadowRadius: 5 
  },
  iconCircle: { 
    width: 45, 
    height: 45, 
    borderRadius: 15, 
    backgroundColor: '#fab1a030', 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  logInfo: { 
    flex: 1, 
    marginLeft: 15 
  },
  itemName: { 
    fontSize: 17, 
    fontWeight: 'bold', 
    color: '#2d3436',
    textTransform: 'capitalize' 
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4
  },
  timeText: { 
    fontSize: 13, 
    color: '#b2bec3', 
    marginLeft: 4
  },
  amountContainer: { 
    alignItems: 'flex-end',
    backgroundColor: '#f1f2f6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12
  },
  amountText: { 
    fontSize: 16, 
    fontWeight: 'bold', 
    color: '#d63031' 
  },
  unitText: { 
    fontSize: 9, 
    color: '#b2bec3', 
    fontWeight: 'bold' 
  },
  emptyContainer: { 
    alignItems: 'center', 
    justifyContent: 'center', 
    marginTop: 80, 
    paddingHorizontal: 50 
  },
  emptyIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#dfe6e9',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20
  },
  emptyText: { 
    fontSize: 18, 
    fontWeight: 'bold', 
    color: '#636e72' 
  },
  emptySubText: { 
    fontSize: 14, 
    color: '#b2bec3', 
    marginTop: 8, 
    textAlign: 'center',
    lineHeight: 20
  }
});