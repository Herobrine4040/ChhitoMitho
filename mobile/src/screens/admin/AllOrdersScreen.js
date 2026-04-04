import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import supabase from '../../lib/supabase';

export default function AllOrdersScreen() {
  const navigation = useNavigation();
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState('All');

  useEffect(() => { loadOrders(); }, []);

  async function loadOrders() {
    const { data } = await supabase
      .from('orders')
      .select('*, shops(name), users(name)')
      .order('created_at', { ascending: false })
      .limit(100);
    setOrders(data || []);
  }

  const filtered = filter === 'All' ? orders : orders.filter(o => o.status === filter);

  const renderOrder = ({ item: o }) => (
    <View style={styles.orderRow}>
      <View style={styles.orderMain}>
        <Text style={styles.orderId}>#{o.id.slice(0, 8)}</Text>
        <Text style={styles.orderMeta}>{o.users?.name} @ {o.shops?.name}</Text>
      </View>
      <View style={styles.orderSide}>
        <Text style={styles.total}>Rs. {o.total}</Text>
        <View style={[styles.chip, styles[`chip_${o.status.toLowerCase().replace(/ /g, '-')}`]]}>
          <Text style={styles.chipText}>{o.status}</Text>
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.filters}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {['All', 'Pending', 'Accepted', 'Preparing', 'Out for Delivery', 'Delivered'].map(s => (
            <TouchableOpacity 
              key={s} 
              style={[styles.filterBtn, filter === s && styles.filterBtnActive]}
              onPress={() => setFilter(s)}
            >
              <Text style={[styles.filterText, filter === s && styles.filterTextActive]}>{s}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={filtered}
        renderItem={renderOrder}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
      />

      <View style={styles.navBar}>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('ShopApprovals')}>
          <Text style={styles.navIcon}>✅</Text>
          <Text style={styles.navLabel}>Approvals</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('AllOrders')}>
          <Text style={styles.navIconActive}>📦</Text>
          <Text style={styles.navLabelActive}>Orders</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('Users')}>
          <Text style={styles.navIcon}>👥</Text>
          <Text style={styles.navLabel}>Users</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  filters: { backgroundColor: '#FFF', padding: 12, borderBottomWidth: 1, borderBottomColor: '#E5E7EB' },
  filterBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, backgroundColor: '#F3F4F6', marginRight: 8 },
  filterBtnActive: { backgroundColor: '#FF5722' },
  filterText: { fontSize: 10, fontWeight: '700', color: '#6B7280' },
  filterTextActive: { color: '#FFF' },
  list: { paddingBottom: 100 },
  orderRow: { backgroundColor: '#FFF', padding: 16, borderBottomWidth: 1, borderBottomColor: '#F3F4F6', flexDirection: 'row', justifyContent: 'space-between' },
  orderId: { fontWeight: '800', fontSize: 14 },
  orderMeta: { fontSize: 12, color: '#6B7280', marginTop: 4 },
  orderSide: { alignItems: 'flex-end' },
  total: { fontWeight: '700', fontSize: 12, marginBottom: 4 },
  chip: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 },
  chipText: { fontSize: 8, fontWeight: '800' },
  chip_pending: { backgroundColor: '#FFFBEB' },
  chip_accepted: { backgroundColor: '#EFF6FF' },
  chip_preparing: { backgroundColor: '#F5F3FF' },
  chip_out_for_delivery: { backgroundColor: '#ECFDF5' },
  chip_delivered: { backgroundColor: '#ECFDF5' },
  navBar: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 80, backgroundColor: '#FFFFFF', borderTopWidth: 1, borderTopColor: '#E5E7EB', flexDirection: 'row', paddingBottom: 20 },
  navItem: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  navIcon: { fontSize: 24, opacity: 0.4 },
  navIconActive: { fontSize: 24 },
  navLabel: { fontSize: 10, color: '#9CA3AF' },
  navLabelActive: { fontSize: 10, color: '#FF5722', fontWeight: '700' },
});
