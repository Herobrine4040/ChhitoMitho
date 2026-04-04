import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, FlatList, TouchableOpacity } from 'react-native';

const DEMO_MENU = [
  { id: '1', name: 'Buff Momo', price: 150, category: 'Momo' },
  { id: '2', name: 'Chicken Momo', price: 180, category: 'Momo' },
  { id: '3', name: 'Veg Chowmein', price: 120, category: 'Noodles' },
];

export default function ShopProfileScreen({ route, navigation }) {
  const { shop } = route.params || { shop: { name: 'Demo Shop', image: 'https://via.placeholder.com/400' } };
  const [cart, setCart] = useState([]);

  const addToCart = (item) => {
    setCart([...cart, item]);
  };

  const goToCart = () => {
    navigation.navigate('CartCheckout', { cartItems: cart });
  };

  return (
    <View style={styles.container}>
      <Image source={{ uri: shop.image }} style={styles.headerImage} />
      
      <View style={styles.infoContainer}>
        <Text style={styles.shopName}>{shop.name}</Text>
        <Text style={styles.menuTitle}>Menu</Text>
      </View>

      <FlatList
        data={DEMO_MENU}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.menuList}
        renderItem={({ item }) => (
          <View style={styles.menuItemCard}>
            <View>
              <Text style={styles.menuItemName}>{item.name}</Text>
              <Text style={styles.menuItemPrice}>Rs. {item.price}</Text>
            </View>
            <TouchableOpacity style={styles.addButton} onPress={() => addToCart(item)}>
              <Text style={styles.addButtonText}>Add</Text>
            </TouchableOpacity>
          </View>
        )}
      />

      {cart.length > 0 && (
        <View style={styles.cartBar}>
          <Text style={styles.cartText}>{cart.length} items in cart</Text>
          <TouchableOpacity style={styles.checkoutButton} onPress={goToCart}>
            <Text style={styles.checkoutButtonText}>View Cart</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  headerImage: {
    width: '100%',
    height: 200,
  },
  infoContainer: {
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  shopName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  menuTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#6B7280',
    marginTop: 16,
  },
  menuList: {
    padding: 16,
  },
  menuItemCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  menuItemName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  menuItemPrice: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
  },
  addButton: {
    backgroundColor: '#FF5722',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  addButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  cartBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    paddingBottom: 32, // safe area approx
  },
  cartText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  checkoutButton: {
    backgroundColor: '#FF5722',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  checkoutButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
});
