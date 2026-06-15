import React, { useState, useCallback } from 'react';
import { StyleSheet, Text, View, FlatList, SafeAreaView, RefreshControl, Platform, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter, useLocalSearchParams } from 'expo-router';
import axios from 'axios';

const API_BASE = "http://192.168.100.5:5000/api";

export default function InventoryList() {
  const router = useRouter();
  const { filter } = useLocalSearchParams();
  const [ingredients, setIngredients] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const fetchIngredients = async () => {
    setRefreshing(true);
    try {
      const response = await axios.get(`${API_BASE}/ingredients`);
      let data = response.data;

      if (filter === 'low') {
        data = data.filter((i: any) => i.quantity <= (i.minThreshold || 5));
      } else if (filter === 'expiring') {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const limit = new Date();
        limit.setDate(today.getDate() + 3);
        data = data.filter((i: any) => {
          if (!i.expiryDate) return false;
          const exp = new Date(i.expiryDate);
          return exp <= limit && exp >= today;
        });
      }
      setIngredients(data);
    } catch (error) {
      console.error("Fetch Error:", error);
    } finally {
      setRefreshing(false);
    }
  };

  useFocusEffect(useCallback(() => { fetchIngredients(); }, [filter]));

  const handleDelete = (id: string, name: string) => {
    Alert.alert("Delete Item", `Are you sure you want to remove ${name}?`, [
      { text: "Cancel", style: "cancel" },
      { 
        text: "Delete", 
        style: "destructive", 
        onPress: async () => {
          await axios.delete(`${API_BASE}/ingredients/${id}`);
          fetchIngredients();
        } 
      }
    ]);
  };

  const renderItem = ({ item }: any) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const expDate = item.expiryDate ? new Date(item.expiryDate) : null;
    let daysLeft: number | null = null;
    if (expDate && !isNaN(expDate.getTime())) {
      const diff = expDate.getTime() - today.getTime();
      daysLeft = Math.ceil(diff / (1000 * 60 * 60 * 24));
    }

    // STOCK LOGIC
    const isOutOfStock = item.quantity <= 0;
    const isLow = !isOutOfStock && item.quantity <= (item.minThreshold || 5);
    const isExpiring = daysLeft !== null && daysLeft <= 3;

    return (
      <TouchableOpacity 
        onLongPress={() => handleDelete(item._id, item.name)}
        activeOpacity={0.7}
        style={[
            styles.card, 
            isLow && styles.lowStockBorder,
            isOutOfStock && styles.outOfStockBorder
        ]}
      >
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{item.name}</Text>
          
          <View style={styles.statusContainer}>
             <View style={styles.badge}>
                <Ionicons name="calendar-outline" size={12} color="#636e72" />
                <Text style={[styles.subText, { color: isExpiring ? '#d63031' : '#636e72', fontWeight: isExpiring ? 'bold' : 'normal' }]}>
                  {daysLeft === null ? "No expiry" : daysLeft < 0 ? "Expired" : `${daysLeft} days left`}
                </Text>
             </View>

             {/* Dynamic Stock Badge */}
             {isOutOfStock ? (
                <View style={[styles.badge, {backgroundColor: '#ff7675'}]}>
                    <Text style={{fontSize: 10, fontWeight: 'bold', color: 'white'}}>OUT OF STOCK</Text>
                </View>
             ) : isLow ? (
                <View style={[styles.badge, {backgroundColor: '#ffeaa7'}]}>
                    <Text style={{fontSize: 10, fontWeight: 'bold', color: '#d35400'}}>LOW STOCK</Text>
                </View>
             ) : null}
          </View>

          <TouchableOpacity 
            style={styles.editBtn} 
            onPress={() => router.push({ 
              pathname: '/edit', 
              params: { id: item._id, name: item.name, quantity: item.quantity, expiryDate: item.expiryDate } 
            })}
          >
            <Ionicons name="create-outline" size={14} color="#00b894" />
            <Text style={styles.editBtnText}>EDIT</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.rightSide}>
          {/* Quantity text turns red if out of stock */}
          <Text style={[styles.qtyText, isOutOfStock && {color: '#d63031'}]}>{item.quantity}</Text>
          <Text style={styles.unitText}>{item.unit || 'pcs'}</Text>
          
          <View style={styles.actionRow}>
            <TouchableOpacity 
              style={styles.priceIconBtn} 
              onPress={() => router.push({ pathname: '/prices', params: { name: item.name, id: item._id } })}
            >
              <Ionicons name="stats-chart" size={18} color="#0984e3" />
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.useBtn, isOutOfStock && {backgroundColor: '#dfe6e9'}]} 
              disabled={isOutOfStock}
              onPress={async () => {
                await axios.put(`${API_BASE}/ingredients/${item._id}`, { quantity: Math.max(0, item.quantity - 1) });
                fetchIngredients();
              }}
            >
              <Text style={styles.useBtnText}>USE</Text>
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerRow}>
        <View>
            <Text style={styles.title}>
                {filter === 'low' ? 'Low Stock' : filter === 'expiring' ? 'Expiring Soon' : 'My Inventory'}
            </Text>
            <Text style={styles.subtitle}>{ingredients.length} items tracked</Text>
        </View>
        {filter && filter !== 'all' && (
          <TouchableOpacity onPress={() => router.setParams({ filter: 'all' })} style={styles.clearBtn}>
            <Text style={styles.clearBtnText}>Show All</Text>
          </TouchableOpacity>
        )}
      </View>
      
      <FlatList 
        data={ingredients} 
        keyExtractor={(item: any) => item._id} 
        renderItem={renderItem} 
        contentContainerStyle={{paddingBottom: 100}}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={fetchIngredients} tintColor="#0984e3" />}
        ListEmptyComponent={
            <View style={styles.emptyContainer}>
                <Ionicons name="cube-outline" size={60} color="#dfe6e9" />
                <Text style={styles.empty}>No items found</Text>
            </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f6fa', paddingTop: Platform.OS === 'android' ? 40 : 0 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, marginBottom: 15 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#2d3436' },
  subtitle: { fontSize: 14, color: '#b2bec3', marginTop: -2 },
  clearBtn: { backgroundColor: '#0984e3', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  clearBtnText: { color: 'white', fontWeight: 'bold', fontSize: 12 },
  
  card: { backgroundColor: '#FFF', marginHorizontal: 20, marginBottom: 15, padding: 16, borderRadius: 24, flexDirection: 'row', elevation: 2, shadowColor: '#000', shadowOffset: {width: 0, height: 2}, shadowOpacity: 0.05, shadowRadius: 5 },
  lowStockBorder: { borderLeftWidth: 5, borderLeftColor: '#fab1a0' },
  outOfStockBorder: { borderLeftWidth: 5, borderLeftColor: '#d63031' },
  
  name: { fontSize: 18, fontWeight: 'bold', color: '#2d3436', textTransform: 'capitalize' },
  statusContainer: { flexDirection: 'row', gap: 6, marginTop: 6 },
  badge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f1f2f6', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  subText: { fontSize: 11, marginLeft: 4 },
  
  editBtn: { flexDirection: 'row', alignItems: 'center', marginTop: 12 },
  editBtnText: { color: '#00b894', fontSize: 12, fontWeight: 'bold', marginLeft: 4 },
  
  rightSide: { alignItems: 'flex-end', justifyContent: 'center' },
  qtyText: { fontSize: 24, fontWeight: 'bold', color: '#2d3436' },
  unitText: { fontSize: 12, color: '#b2bec3', marginTop: -4, marginBottom: 8, fontWeight: '600' },
  
  actionRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  priceIconBtn: { width: 40, height: 40, backgroundColor: '#f1f2f6', borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  useBtn: { backgroundColor: '#0984e3', paddingHorizontal: 18, height: 40, borderRadius: 12, justifyContent: 'center' },
  useBtnText: { color: 'white', fontWeight: 'bold', fontSize: 14 },
  
  emptyContainer: { alignItems: 'center', marginTop: 100 },
  empty: { textAlign: 'center', marginTop: 10, color: '#b2bec3', fontSize: 16, fontWeight: '500' }
});