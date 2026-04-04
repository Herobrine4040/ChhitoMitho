import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import supabase from '../../lib/supabase';

export default function UsersScreen() {
  const navigation = useNavigation();
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');

  useEffect(() => { loadUsers(); }, []);

  async function loadUsers() {
    const { data } = await supabase.from('users').select('*').order('created_at', { ascending: false });
    setUsers(data || []);
  }

  const filtered = users.filter(u =>
    u.name?.toLowerCase().includes(search.toLowerCase())
  );

  const renderUser = ({ item: u }) => (
    <View style={styles.userRow}>
      <View style={styles.userMain}>
        <Text style={styles.userName}>{u.name}</Text>
        <Text style={styles.userMeta}>{u.phone || 'No phone'}</Text>
      </View>
      <View style={[styles.roleChip, styles[`role_${u.role}`]]}>
        <Text style={styles.roleText}>{u.role.toUpperCase()}</Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.searchWrap}>
        <TextInput 
          style={styles.searchInput} 
          placeholder="🔍 Search users..." 
          value={search} 
          onChangeText={setSearch} 
        />
      </View>

      <FlatList
        data={filtered}
        renderItem={renderUser}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
      />

      <View style={styles.navBar}>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('ShopApprovals')}>
          <Text style={styles.navIcon}>✅</Text>
          <Text style={styles.navLabel}>Approvals</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('AllOrders')}>
          <Text style={styles.navIcon}>📦</Text>
          <Text style={styles.navLabel}>Orders</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('Users')}>
          <Text style={styles.navIconActive}>👥</Text>
          <Text style={styles.navLabelActive}>Users</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  searchWrap: { backgroundColor: '#FFF', padding: 12, borderBottomWidth: 1, borderBottomColor: '#E5E7EB' },
  searchInput: { backgroundColor: '#F3F4F6', borderRadius: 8, padding: 10, fontSize: 14 },
  list: { paddingBottom: 100 },
  userRow: { backgroundColor: '#FFF', padding: 16, borderBottomWidth: 1, borderBottomColor: '#F3F4F6', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  userName: { fontWeight: '700', fontSize: 14 },
  userMeta: { fontSize: 12, color: '#6B7280', marginTop: 2 },
  roleChip: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  role_customer: { backgroundColor: '#F5F3FF' },
  role_shop_owner: { backgroundColor: '#FFFBEB' },
  role_admin: { backgroundColor: '#FEF2F2' },
  roleText: { fontSize: 8, fontWeight: '800' },
  navBar: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 80, backgroundColor: '#FFFFFF', borderTopWidth: 1, borderTopColor: '#E5E7EB', flexDirection: 'row', paddingBottom: 20 },
  navItem: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  navIcon: { fontSize: 24, opacity: 0.4 },
  navIconActive: { fontSize: 24 },
  navLabel: { fontSize: 10, color: '#9CA3AF' },
  navLabelActive: { fontSize: 10, color: '#FF5722', fontWeight: '700' },
});
