import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../../auth/AuthProvider';
import supabase from '../../lib/supabase';

export default function CartScreen() {
  const { user } = useAuth();
  const navigation = useNavigation();
  const [cartItems, setCartItems] = useState([]);
  const [shopId, setShopId] = useState(null);
  const [payment, setPayment] = useState('cod');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadCart();
  }, []);

  async function loadCart() {
    const allKeys = await AsyncStorage.getAllKeys();
    const cartKey = allKeys.find(k => k.startsWith('cart_'));
    if (cartKey) {
      setShopId(cartKey.replace('cart_', ''));
      const data = await AsyncStorage.getItem(cartKey);
      setCartItems(Object.values(JSON.parse(data)));
    }
  }

  const subtotal = cartItems.reduce((sum, i) => sum + i.price * i.qty, 0);
  const platformFee = 15;
  const total = subtotal + platformFee;

  const handleCheckout = async () => {
    if (!shopId || cartItems.length === 0) return;
    setLoading(true);

    const orderItems = cartItems.map(i => ({
      menu_item_id: i.id,
      name: i.name,
      price: i.price,
      quantity: i.qty,
    }));

    const { data, error } = await supabase.from('orders').insert({
      customer_id: user.id,
      shop_id: shopId,
      items: orderItems,
      subtotal,
      platform_fee: platformFee,
      total,
      payment_method: payment,
      status: 'Pending',
    }).select().single();

    setLoading(false);
    if (error) {
      Alert.alert('Error', error.message);
      return;
    }

    // Clear all carts
    const allKeys = await AsyncStorage.getAllKeys();
    const cartKeys = allKeys.filter(k => k.startsWith('cart_'));
    await AsyncStorage.multiRemove(cartKeys);
    
    navigation.navigate('OrderStatus', { orderId: data.id });
  };

  if (cartItems.length === 0) {
    return (
      <View style={styles.container}>
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>🛒</Text>
          <Text style={styles.emptyTitle}>Your cart is empty</Text>
          <TouchableOpacity
            style={styles.emptyButton}
            onPress={() => navigation.navigate('Home')}
          >
            <Text style={styles.emptyButtonText}>Browse Shops</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scroll}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Order Items</Text>
          {cartItems.map(item => (
            <View key={item.id} style={styles.cartRow}>
              <View>
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.itemMeta}>Rs. {item.price} × {item.qty}</Text>
              </View>
              <Text style={styles.itemTotal}>Rs. {item.price * item.qty}</Text>
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Summary</Text>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal</Text>
            <Text style={styles.summaryValue}>Rs. {subtotal}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Platform Fee</Text>
            <Text style={styles.summaryValue}>Rs. {platformFee}</Text>
          </View>
          <View style={[styles.summaryRow, styles.summaryTotal]}>
            <Text style={styles.summaryTotalLabel}>Total</Text>
            <Text style={styles.summaryTotalValue}>Rs. {total}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Payment Method</Text>
          <TouchableOpacity
            style={[styles.paymentOption, payment === 'cod' && styles.paymentSelected]}
            onPress={() => setPayment('cod')}
          >
            <Text style={styles.paymentText}>💵 Cash on Delivery</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.paymentOption, payment === 'esewa' && styles.paymentSelected]}
            onPress={() => setPayment('esewa')}
          >
            <Text style={styles.paymentText}>📱 eSewa</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <TouchableOpacity
        style={[styles.checkoutBtn, loading && styles.btnDisabled]}
        onPress={handleCheckout}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.checkoutBtnText}>Place Order · Rs. {total}</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  scroll: {
    flex: 1,
  },
  section: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    marginVertical: 8,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#E5E7EB',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 16,
  },
  cartRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  itemName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
  },
  itemMeta: {
    fontSize: 12,
    color: '#6B7280',
  },
  itemTotal: {
    fontWeight: '700',
    color: '#1F2937',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  summaryLabel: {
    color: '#6B7280',
  },
  summaryValue: {
    fontWeight: '600',
  },
  summaryTotal: {
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    paddingTop: 12,
    marginTop: 8,
  },
  summaryTotalLabel: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1F2937',
  },
  summaryTotalValue: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1F2937',
  },
  paymentOption: {
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    marginBottom: 10,
  },
  paymentSelected: {
    borderColor: '#FF5722',
    backgroundColor: 'rgba(255, 87, 34, 0.1)',
  },
  paymentText: {
    fontWeight: '600',
  },
  checkoutBtn: {
    backgroundColor: '#FF5722',
    padding: 20,
    alignItems: 'center',
    margin: 16,
    borderRadius: 16,
  },
  btnDisabled: {
    opacity: 0.6,
  },
  checkoutBtnText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 24,
  },
  emptyButton: {
    backgroundColor: '#FF5722',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 50,
  },
  emptyButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
});
