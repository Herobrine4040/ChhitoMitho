import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Image,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../auth/AuthProvider';
import supabase from '../../lib/supabase';

export default function MenuScreen() {
  const { user } = useAuth();
  const navigation = useNavigation();
  const [shop, setShop] = useState(null);
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ name: '', description: '', price: '' });
  const [adding, setAdding] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => { loadShop(); }, [user]);

  async function loadShop() {
    const { data } = await supabase.from('shops').select('*').eq('owner_id', user.id).single();
    if (data) { setShop(data); loadItems(data.id); }
  }

  async function loadItems(shopId) {
    const { data } = await supabase.from('menu_items').select('*').eq('shop_id', shopId).order('name');
    setItems(data || []);
  }

  async function addItem() {
    if (!shop || !form.name || !form.price) return;
    setLoading(true);
    await supabase.from('menu_items').insert({ ...form, price: parseFloat(form.price), shop_id: shop.id });
    setForm({ name: '', description: '', price: '' });
    setAdding(false);
    setLoading(false);
    loadItems(shop.id);
  }

  async function toggleAvailability(item) {
    await supabase.from('menu_items').update({ is_available: !item.is_available }).eq('id', item.id);
    loadItems(shop.id);
  }

  async function deleteItem(itemId) {
    Alert.alert('Delete', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        await supabase.from('menu_items').delete().eq('id', itemId);
        loadItems(shop.id);
      }}
    ]);
  }

  const renderItem = ({ item }) => (
    <View style={[styles.itemCard, !item.is_available && styles.itemUnavailable]}>
      <View style={styles.itemInfo}>
        <Text style={styles.itemName}>{item.name}</Text>
        <Text style={styles.itemPrice}>Rs. {item.price}</Text>
      </View>
      <View style={styles.actions}>
        <TouchableOpacity style={styles.toggleBtn} onPress={() => toggleAvailability(item)}>
           <Text style={styles.toggleBtnText}>{item.is_available ? 'Available' : 'Sold Out'}</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => deleteItem(item.id)}>
          <Text style={styles.deleteText}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.topHeader}>
        <Text style={styles.headerTitle}>Menu Items</Text>
        <TouchableOpacity style={styles.addBtn} onPress={() => setAdding(!adding)}>
          <Text style={styles.addBtnText}>{adding ? 'Cancel' : '+ Add Item'}</Text>
        </TouchableOpacity>
      </View>

      {adding && (
        <View style={styles.formCard}>
          <TextInput style={styles.input} placeholder="Item Name" value={form.name} onChangeText={t => setForm({...form, name: t})} />
          <TextInput style={styles.input} placeholder="Price (Rs.)" keyboardType="numeric" value={form.price} onChangeText={t => setForm({...form, price: t})} />
          <TouchableOpacity style={styles.saveBtn} onPress={addItem} disabled={loading}>
            <Text style={styles.saveBtnText}>{loading ? 'Adding...' : 'Save Item'}</Text>
          </TouchableOpacity>
        </View>
      )}

      <FlatList
        data={items}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContainer}
      />

      <View style={styles.navBar}>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('LiveOrders')}>
          <Text style={styles.navIcon}>📋</Text>
          <Text style={styles.navLabel}>Orders</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('Menu')}>
          <Text style={styles.navIconActive}>🍔</Text>
          <Text style={styles.navLabelActive}>Menu</Text>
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
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  topHeader: { flexDirection: 'row', justifyContent: 'space-between', padding: 16, backgroundColor: '#FFF' },
  headerTitle: { fontSize: 20, fontWeight: '800' },
  addBtn: { backgroundColor: '#FF5722', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  addBtnText: { color: '#FFF', fontWeight: '700', fontSize: 12 },
  formCard: { backgroundColor: '#FFF', padding: 16, margin: 16, borderRadius: 16, borderWidth: 1, borderColor: '#E5E7EB' },
  input: { borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 8, padding: 12, marginBottom: 12 },
  saveBtn: { backgroundColor: '#FF5722', padding: 14, borderRadius: 8, alignItems: 'center' },
  saveBtnText: { color: '#FFF', fontWeight: '700' },
  listContainer: { padding: 16, paddingBottom: 100 },
  itemCard: { backgroundColor: '#FFF', borderRadius: 12, padding: 16, marginBottom: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  itemUnavailable: { opacity: 0.5 },
  itemName: { fontSize: 16, fontWeight: '700' },
  itemPrice: { color: '#6B7280', marginTop: 4 },
  actions: { alignItems: 'flex-end' },
  toggleBtn: { backgroundColor: '#F3F4F6', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, marginBottom: 8 },
  toggleBtnText: { fontSize: 10, fontWeight: '700' },
  deleteText: { color: '#EF4444', fontSize: 12, fontWeight: '600' },
  navBar: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 80, backgroundColor: '#FFFFFF', borderTopWidth: 1, borderTopColor: '#E5E7EB', flexDirection: 'row', paddingBottom: 20 },
  navItem: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  navIcon: { fontSize: 24, opacity: 0.4 },
  navIconActive: { fontSize: 24 },
  navLabel: { fontSize: 10, color: '#9CA3AF' },
  navLabelActive: { fontSize: 10, color: '#FF5722', fontWeight: '700' },
});
