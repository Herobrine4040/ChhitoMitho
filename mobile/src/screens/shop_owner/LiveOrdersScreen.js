import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../auth/AuthProvider';
import supabase from '../../lib/supabase';

const STATUS_STEPS = ['Pending', 'Accepted', 'Preparing', 'Out for Delivery', 'Delivered'];

export default function LiveOrdersScreen() {
  const { user, signOut } = useAuth();
  const navigation = useNavigation();
  const [shop, setShop] = useState(null);
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState('Pending');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadShop();
  }, [user]);

  async function loadShop() {
    const { data } = await supabase.from('shops').select('*').eq('owner_id', user.id).single();
    if (data) {
      setShop(data);
      loadOrders(data.id);
      subscribeOrders(data.id);
    }
  }

  async function loadOrders(shopId) {
    const { data } = await supabase
      .from('orders')
      .select('*')
      .eq('shop_id', shopId)
      .order('created_at', { ascending: false });
    setOrders(data || []);
    setLoading(false);
  }

  function subscribeOrders(shopId) {
    const channel = supabase
      .channel(`shop_orders_${shopId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'orders', filter: `shop_id=eq.${shopId}` },
        () => loadOrders(shopId)
      )
      .subscribe();
    return () => supabase.removeChannel(channel);
  }

  async function updateStatus(orderId, newStatus) {
    await supabase.from('orders').update({ status: newStatus }).eq('id', orderId);
  }

  const filtered = orders.filter(o => filter === 'All' || o.status === filter);

  const renderOrder = ({ item: order }) => (
    <View style={styles.orderCard}>
      <View style={styles.orderHeader}>
        <Text style={styles.orderId}>#{order.id.slice(0, 8)}</Text>
        <View style={[styles.statusChip, styles[`chip_${order.status.toLowerCase().replace(/ /g, '-')}`]]}>
          <Text style={styles.statusChipText}>{order.status}</Text>
        </View>
      </View>
      
      <View style={styles.itemsList}>
        {order.items.map((item, i) => (
          <Text key={i} style={styles.itemText}>{item.name} × {item.quantity}</Text>
        ))}
      </View>

      <View style={styles.orderFooter}>
        <Text style={styles.totalText}>Rs. {order.total} · {order.payment_method.toUpperCase()}</Text>
        {STATUS_STEPS.indexOf(order.status) < STATUS_STEPS.length - 1 && (
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => updateStatus(order.id, STATUS_STEPS[STATUS_STEPS.indexOf(order.status) + 1])}
          >
            <Text style={styles.actionBtnText}>
              → {STATUS_STEPS[STATUS_STEPS.indexOf(order.status) + 1]}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.filterBar}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
          {['All', ...STATUS_STEPS].map(s => (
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

      {loading ? (
        <ActivityIndicator size="large" color="#FF5722" style={{ marginTop: 20 }} />
      ) : (
        <FlatList
          data={filtered}
          renderItem={renderOrder}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContainer}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>📭</Text>
              <Text style={styles.emptyText}>No {filter} orders</Text>
            </View>
          }
        />
      )}

      <View style={styles.navBar}>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('LiveOrders')}>
          <Text style={styles.navIconActive}>📋</Text>
          <Text style={styles.navLabelActive}>Orders</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('Menu')}>
          <Text style={styles.navIcon}>🍔</Text>
          <Text style={styles.navLabel}>Menu</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('ShopProfile')}>
          <Text style={styles.navIcon}>🏪</Text>
          <Text style={styles.navLabel}>Profile</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  filterBar: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  filterScroll: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  filterBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    marginRight: 8,
  },
  filterBtnActive: {
    backgroundColor: '#FF5722',
  },
  filterText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
  },
  filterTextActive: {
    color: '#FFFFFF',
  },
  listContainer: {
    padding: 16,
    paddingBottom: 100,
  },
  orderCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  orderId: {
    fontWeight: '800',
    fontSize: 14,
    color: '#1F2937',
  },
  statusChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusChipText: {
    fontSize: 10,
    fontWeight: '800',
  },
  chip_pending: { backgroundColor: '#FFFBEB' },
  chip_accepted: { backgroundColor: '#EFF6FF' },
  chip_preparing: { backgroundColor: '#F5F3FF' },
  chip_out_for_delivery: { backgroundColor: '#ECFDF5' },
  chip_delivered: { backgroundColor: '#ECFDF5' },
  itemsList: {
    marginBottom: 16,
  },
  itemText: {
    color: '#6B7280',
    fontSize: 14,
    marginBottom: 2,
  },
  orderFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    paddingTop: 12,
  },
  totalText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1F2937',
  },
  actionBtn: {
    backgroundColor: '#FF5722',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  actionBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  emptyState: {
    alignItems: 'center',
    marginTop: 64,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    color: '#6B7280',
    fontSize: 16,
  },
  navBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 80,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    flexDirection: 'row',
    paddingBottom: 20,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navIcon: { fontSize: 24, opacity: 0.4 },
  navIconActive: { fontSize: 24 },
  navLabel: { fontSize: 10, color: '#9CA3AF' },
  navLabelActive: { fontSize: 10, color: '#FF5722', fontWeight: '700' },
});
