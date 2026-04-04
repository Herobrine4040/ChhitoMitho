import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../auth/AuthProvider';
import supabase from '../../lib/supabase';

export default function ShopProfileScreen() {
  const { user, signOut } = useAuth();
  const navigation = useNavigation();
  const [shop, setShop] = useState(null);
  const [form, setForm] = useState({ name: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => { loadShop(); }, [user]);

  async function loadShop() {
    const { data } = await supabase.from('shops').select('*').eq('owner_id', user.id).single();
    if (data) { setShop(data); setForm({ name: data.name }); }
  }

  async function saveShop() {
    setLoading(true);
    await supabase.from('shops').update({ name: form.name }).eq('id', shop.id);
    setLoading(false);
    loadShop();
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.card}>
          {shop?.image && <Image source={{ uri: shop.image }} style={styles.shopImg} />}
          <View style={styles.ratingBox}>
            <Text style={styles.ratingText}>⭐ {shop?.rating?.toFixed(1) || '—'} Rating</Text>
          </View>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Shop Name</Text>
            <TextInput style={styles.input} value={form.name} onChangeText={t => setForm({ name: t })} />
          </View>
          <TouchableOpacity style={styles.saveBtn} onPress={saveShop}>
            <Text style={styles.saveText}>{loading ? 'Saving...' : 'Save Changes'}</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={signOut}>
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>
      </ScrollView>

      <View style={styles.navBar}>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('LiveOrders')}>
          <Text style={styles.navIcon}>📋</Text>
          <Text style={styles.navLabel}>Orders</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('Menu')}>
          <Text style={styles.navIcon}>🍔</Text>
          <Text style={styles.navLabel}>Menu</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('ShopProfile')}>
          <Text style={styles.navIconActive}>🏪</Text>
          <Text style={styles.navLabelActive}>Profile</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  scroll: { padding: 16, paddingBottom: 100 },
  card: { backgroundColor: '#FFF', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#E5E7EB' },
  shopImg: { width: '100%', height: 180, borderRadius: 12, marginBottom: 16 },
  ratingBox: { alignSelf: 'flex-start', backgroundColor: '#FFF8E1', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, marginBottom: 16 },
  ratingText: { color: '#F59E0B', fontWeight: '700' },
  inputGroup: { marginBottom: 16 },
  label: { fontSize: 12, fontWeight: '700', color: '#6B7280', marginBottom: 4 },
  input: { borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 8, padding: 12 },
  saveBtn: { backgroundColor: '#FF5722', padding: 16, borderRadius: 12, alignItems: 'center' },
  saveText: { color: '#FFF', fontWeight: '700' },
  logoutBtn: { marginTop: 24, padding: 16, alignItems: 'center' },
  logoutText: { color: '#EF4444', fontWeight: '700' },
  navBar: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 80, backgroundColor: '#FFFFFF', borderTopWidth: 1, borderTopColor: '#E5E7EB', flexDirection: 'row', paddingBottom: 20 },
  navItem: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  navIcon: { fontSize: 24, opacity: 0.4 },
  navIconActive: { fontSize: 24 },
  navLabel: { fontSize: 10, color: '#9CA3AF' },
  navLabelActive: { fontSize: 10, color: '#FF5722', fontWeight: '700' },
});
