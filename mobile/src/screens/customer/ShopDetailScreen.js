import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import supabase from '../../lib/supabase';

export default function ShopDetailScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const { shopId } = route.params;
  const [shop, setShop] = useState(null);
  const [menu, setMenu] = useState([]);
  const [cart, setCart] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadShop();
    loadMenu();
    loadCart();
  }, [shopId]);

  async function loadShop() {
    const { data } = await supabase.from('shops').select('*').eq('id', shopId).single();
    setShop(data);
  }

  async function loadMenu() {
    const { data } = await supabase
      .from('menu_items')
      .select('*')
      .eq('shop_id', shopId)
      .eq('is_available', true)
      .order('name');
    setMenu(data || []);
    setLoading(false);
  }

  async function loadCart() {
    const saved = await AsyncStorage.getItem(`cart_${shopId}`);
    if (saved) setCart(JSON.parse(saved));
  }

  async function addToCart(item) {
    const updated = { ...cart, [item.id]: { ...item, qty: (cart[item.id]?.qty || 0) + 1 } };
    setCart(updated);
    await AsyncStorage.setItem(`cart_${shopId}`, JSON.stringify(updated));
  }

  async function removeFromCart(itemId) {
    const updated = { ...cart };
    if (updated[itemId]?.qty > 1) {
      updated[itemId].qty -= 1;
    } else {
      delete updated[itemId];
    }
    setCart(updated);
    await AsyncStorage.setItem(`cart_${shopId}`, JSON.stringify(updated));
  }

  const cartCount = Object.values(cart).reduce((sum, i) => sum + i.qty, 0);
  const cartTotal = Object.values(cart).reduce((sum, i) => sum + i.price * i.qty, 0);

  const renderMenuItem = ({ item }) => (
    <View style={styles.menuCard}>
      {item.image && <Image source={{ uri: item.image }} style={styles.menuImg} />}
      <View style={styles.menuInfo}>
        <Text style={styles.menuName}>{item.name}</Text>
        {item.description && <Text style={styles.menuDesc}>{item.description}</Text>}
        <View style={styles.menuFooter}>
          <Text style={styles.price}>Rs. {item.price}</Text>
          <View style={styles.qtyControls}>
            {cart[item.id] && (
              <>
                <TouchableOpacity
                  style={styles.qtyBtn}
                  onPress={() => removeFromCart(item.id)}
                >
                  <Text style={styles.qtyBtnText}>−</Text>
                </TouchableOpacity>
                <Text style={styles.qtyNum}>{cart[item.id].qty}</Text>
              </>
            )}
            <TouchableOpacity
              style={[styles.qtyBtn, styles.qtyBtnAdd]}
              onPress={() => addToCart(item)}
            >
              <Text style={[styles.qtyBtnText, styles.qtyBtnTextAdd]}>+</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingScreen}>
        <ActivityIndicator size="large" color="#FF5722" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={menu}
        renderItem={renderMenuItem}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContainer}
        ListHeaderComponent={
          shop && (
            <View style={styles.shopHero}>
              {shop.image && <Image source={{ uri: shop.image }} style={styles.shopHeroImg} />}
              <View style={styles.shopHeroInfo}>
                <Text style={styles.shopHeroName}>{shop.name}</Text>
                <View style={[styles.ratingBadge, styles.ratingBadgeLarge]}>
                  <Text style={styles.ratingText}>⭐ {shop.rating?.toFixed(1) || 'New'}</Text>
                </View>
              </View>
            </View>
          )
        }
      />

      {cartCount > 0 && (
        <TouchableOpacity
          style={styles.floatingCart}
          onPress={() => navigation.navigate('Cart')}
        >
          <Text style={styles.floatingCartText}>
            {cartCount} items · Rs. {cartTotal}
          </Text>
          <Text style={styles.floatingCartAction}>View Cart →</Text>
        </TouchableOpacity>
      )}
    </View>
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
  listContainer: {
    paddingBottom: 100, // For floating cart
  },
  shopHero: {
    height: 240,
    position: 'relative',
  },
  shopHeroImg: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  shopHeroInfo: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  shopHeroName: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '800',
    marginBottom: 8,
  },
  ratingBadge: {
    backgroundColor: '#FFF8E1',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  ratingBadgeLarge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  ratingText: {
    color: '#F59E0B',
    fontSize: 12,
    fontWeight: '700',
  },
  menuCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginHorizontal: 16,
    marginTop: 16,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  menuImg: {
    width: 100,
    height: 100,
  },
  menuInfo: {
    flex: 1,
    padding: 12,
  },
  menuName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 4,
  },
  menuDesc: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 8,
  },
  menuFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  price: {
    color: '#FF5722',
    fontWeight: '700',
    fontSize: 14,
  },
  qtyControls: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  qtyBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 87, 34, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyBtnAdd: {
    backgroundColor: '#FF5722',
    marginLeft: 8,
  },
  qtyBtnText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FF5722',
  },
  qtyBtnTextAdd: {
    color: '#FFFFFF',
  },
  qtyNum: {
    marginHorizontal: 8,
    fontWeight: '700',
    fontSize: 14,
  },
  floatingCart: {
    position: 'absolute',
    bottom: 24,
    left: 16,
    right: 16,
    backgroundColor: '#1F2937',
    borderRadius: 50,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
  floatingCartText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  floatingCartAction: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
});
