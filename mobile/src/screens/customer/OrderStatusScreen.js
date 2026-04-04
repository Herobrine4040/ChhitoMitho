import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useRoute } from '@react-navigation/native';
import supabase from '../../lib/supabase';

const STATUS_STEPS = ['Pending', 'Accepted', 'Preparing', 'Out for Delivery', 'Delivered'];
const STATUS_ICONS = { Pending: '⏳', Accepted: '✅', Preparing: '👨‍🍳', 'Out for Delivery': '🛵', Delivered: '🎉' };

export default function OrderStatusScreen() {
  const route = useRoute();
  const { orderId } = route.params;
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOrder();
    
    // Subscribe to order updates for real-time status
    const channel = supabase
      .channel(`order_${orderId}`)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'orders', filter: `id=eq.${orderId}` },
        payload => setOrder(payload.new)
      )
      .subscribe();
      
    return () => supabase.removeChannel(channel);
  }, [orderId]);

  async function loadOrder() {
    const { data } = await supabase.from('orders').select('*').eq('id', orderId).single();
    setOrder(data);
    setLoading(false);
  }

  if (loading) {
    return (
      <View style={styles.loadingScreen}>
        <ActivityIndicator size="large" color="#FF5722" />
      </View>
    );
  }

  if (!order) {
    return (
      <View style={styles.emptyState}>
        <Text style={styles.emptyIcon}>❌</Text>
        <Text style={styles.emptyText}>Order not found</Text>
      </View>
    );
  }

  const currentStep = STATUS_STEPS.indexOf(order.status);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.statusCard}>
        <Text style={styles.iconBig}>{STATUS_ICONS[order.status]}</Text>
        <Text style={styles.statusText}>{order.status}</Text>
        <Text style={styles.descText}>
          {order.status === 'Delivered'
            ? 'Your order has been delivered. Enjoy!'
            : 'This page updates automatically as your order moves.'}
        </Text>

        <View style={styles.progressTrack}>
           {/* Simple vertical progress indicator for mobile */}
           {STATUS_STEPS.map((step, i) => (
             <View key={step} style={styles.stepRow}>
               <View style={styles.stepIndicator}>
                 <View style={[styles.stepDot, i <= currentStep && styles.stepDotActive]} />
                 {i < STATUS_STEPS.length - 1 && <View style={[styles.stepLine, i < currentStep && styles.stepLineActive]} />}
               </View>
               <Text style={[styles.stepLabel, i <= currentStep && styles.stepLabelActive]}>{step}</Text>
             </View>
           ))}
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Items Ordered</Text>
        {order.items.map((item, i) => (
          <View key={i} style={styles.itemRow}>
            <Text style={styles.itemText}>{item.name} × {item.quantity}</Text>
            <Text style={styles.itemPrice}>Rs. {item.price * item.quantity}</Text>
          </View>
        ))}
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalValue}>Rs. {order.total}</Text>
        </View>
        <View style={styles.metaRow}>
          <Text style={styles.metaLabel}>Order ID</Text>
          <Text style={styles.metaValue}>#{orderId.slice(0, 8)}</Text>
        </View>
        <View style={styles.metaRow}>
          <Text style={styles.metaLabel}>Payment</Text>
          <Text style={styles.metaValue}>{order.payment_method === 'cod' ? '💵 COD' : '📱 eSewa'}</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  loadingScreen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusCard: {
    backgroundColor: '#FFFFFF',
    padding: 32,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  iconBig: {
    fontSize: 64,
    marginBottom: 16,
  },
  statusText: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1F2937',
    marginBottom: 8,
  },
  descText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 32,
  },
  progressTrack: {
    width: '100%',
    paddingLeft: 24,
  },
  stepRow: {
    flexDirection: 'row',
    height: 50,
  },
  stepIndicator: {
    width: 20,
    alignItems: 'center',
  },
  stepDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#E5E7EB',
    zIndex: 1,
  },
  stepDotActive: {
    backgroundColor: '#FF5722',
  },
  stepLine: {
    width: 2,
    flex: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: -2,
  },
  stepLineActive: {
    backgroundColor: '#FF5722',
  },
  stepLabel: {
    marginLeft: 16,
    fontSize: 14,
    color: '#9CA3AF',
  },
  stepLabelActive: {
    color: '#1F2937',
    fontWeight: '700',
  },
  card: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 16,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  itemText: {
    color: '#1F2937',
  },
  itemPrice: {
    fontWeight: '600',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    paddingTop: 12,
    marginTop: 8,
    marginBottom: 16,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '800',
  },
  totalValue: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FF5722',
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  metaLabel: {
    fontSize: 12,
    color: '#6B7280',
  },
  metaValue: {
    fontSize: 12,
    fontWeight: '600',
  },
});
