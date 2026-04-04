import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';

const PLATFORM_FEE = 15;

export default function CartCheckoutScreen({ route, navigation }) {
  const { cartItems } = route.params || { cartItems: [] };
  const [paymentMethod, setPaymentMethod] = useState('COD');

  const subtotal = cartItems.reduce((sum, item) => sum + item.price, 0);
  const total = subtotal + PLATFORM_FEE;

  const handleCheckout = () => {
    if (paymentMethod === 'eSewa') {
      // Mock eSewa Integration Sandbox Flow
      Alert.alert(
        'eSewa Payment Initiated',
        `Mock redirecting to eSewa with Amount: Rs ${total}`,
        [
          { text: 'Simulate Success', onPress: simulateOrderPlacement }
        ]
      );
    } else {
      simulateOrderPlacement();
    }
  };

  const simulateOrderPlacement = () => {
    Alert.alert('Success', 'Order Placed successfully!');
    // Pass mock order ID back to navigation or context
    navigation.navigate('OrderStatus', { orderId: 'ORD-12345' });
  };

  if (cartItems.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>Your cart is empty.</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Order Summary</Text>
        {cartItems.map((item, idx) => (
          <View key={idx} style={styles.itemRow}>
            <Text style={styles.itemName}>{item.name}</Text>
            <Text style={styles.itemPrice}>Rs. {item.price}</Text>
          </View>
        ))}
        <View style={styles.divider} />
        
        <View style={styles.itemRow}>
          <Text style={styles.summaryText}>Subtotal</Text>
          <Text style={styles.summaryText}>Rs. {subtotal}</Text>
        </View>
        <View style={styles.itemRow}>
          <Text style={styles.summaryText}>Platform Fee</Text>
          <Text style={styles.summaryText}>Rs. {PLATFORM_FEE}</Text>
        </View>
        <View style={[styles.itemRow, styles.totalRow]}>
          <Text style={styles.totalText}>Total</Text>
          <Text style={styles.totalText}>Rs. {total}</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Payment Method</Text>
        <TouchableOpacity 
          style={[styles.paymentOption, paymentMethod === 'COD' && styles.paymentOptionSelected]}
          onPress={() => setPaymentMethod('COD')}
        >
          <Text style={[styles.paymentText, paymentMethod === 'COD' && styles.paymentTextSelected]}>
            Cash on Delivery (COD)
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.paymentOption, paymentMethod === 'eSewa' && styles.paymentOptionSelected]}
          onPress={() => setPaymentMethod('eSewa')}
        >
          <Text style={[styles.paymentText, paymentMethod === 'eSewa' && styles.paymentTextSelected]}>
            Digital Payment (eSewa Sandbox)
          </Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.placeOrderButton} onPress={handleCheckout}>
        <Text style={styles.placeOrderText}>Place Order (Rs. {total})</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    padding: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 18,
    color: '#6B7280',
  },
  section: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 16,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  itemName: {
    fontSize: 16,
    color: '#4B5563',
  },
  itemPrice: {
    fontSize: 16,
    color: '#4B5563',
  },
  divider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: 12,
  },
  summaryText: {
    fontSize: 16,
    color: '#6B7280',
  },
  totalRow: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  totalText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  paymentOption: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
  },
  paymentOptionSelected: {
    borderColor: '#FF5722',
    backgroundColor: '#FFF0ED',
  },
  paymentText: {
    fontSize: 16,
    color: '#4B5563',
  },
  paymentTextSelected: {
    color: '#FF5722',
    fontWeight: 'bold',
  },
  placeOrderButton: {
    backgroundColor: '#FF5722',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    marginBottom: 32,
  },
  placeOrderText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
