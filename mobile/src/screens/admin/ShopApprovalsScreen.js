import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Image,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../auth/AuthProvider';
import supabase from '../../lib/supabase';

export default function ShopApprovalsScreen() {
  const { signOut } = useAuth();
  const navigation = useNavigation();
  const [applications, setApplications] = useState([]);
  const [filter, setFilter] = useState('pending');
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadApplications(); }, [filter]);

  async function loadApplications() {
    setLoading(true);
    const { data } = await supabase
      .from('shop_applications')
      .select('*, users(name, email)')
      .eq('status', filter)
      .order('submitted_at', { ascending: false });
    setApplications(data || []);
    setLoading(false);
  }

  async function reviewApplication(appId, userId, status) {
    await supabase.from('shop_applications').update({ 
      status, 
      reviewed_at: new Date().toISOString() 
    }).eq('id', appId);

    if (status === 'approved') {
      await supabase.from('users').update({ role: 'shop_owner' }).eq('id', userId);
      const app = applications.find(a => a.id === appId);
      if (app) {
        await supabase.from('shops').insert({ 
          name: app.shop_name, 
          owner_id: userId, 
          verification_status: 'approved' 
        });
      }
    }
    loadApplications();
  }

  const renderApp = ({ item: app }) => (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.info}>
          <Text style={styles.shopName}>{app.shop_name}</Text>
          <Text style={styles.ownerName}>By {app.owner_name}</Text>
          <Text style={styles.meta}>📍 {app.address}</Text>
          <Text style={styles.meta}>📞 {app.phone}</Text>
        </View>
        {app.shop_image && <Image source={{ uri: app.shop_image }} style={styles.appImg} />}
      </View>
      
      {filter === 'pending' && (
        <View style={styles.actions}>
          <TouchableOpacity 
            style={[styles.btn, styles.approveBtn]} 
            onPress={() => reviewApplication(app.id, app.user_id, 'approved')}
          >
            <Text style={styles.btnText}>Approve</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.btn, styles.rejectBtn]} 
            onPress={() => reviewApplication(app.id, app.user_id, 'rejected')}
          >
            <Text style={styles.btnText}>Reject</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.filterTabs}>
        {['pending', 'approved', 'rejected'].map(s => (
          <TouchableOpacity 
            key={s} 
            style={[styles.tab, filter === s && styles.tabActive]}
            onPress={() => setFilter(s)}
          >
            <Text style={[styles.tabText, filter === s && styles.tabTextActive]}>{s.toUpperCase()}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={applications}
        renderItem={renderApp}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={styles.empty}>No {filter} applications</Text>}
      />

      <View style={styles.navBar}>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('ShopApprovals')}>
          <Text style={styles.navIconActive}>✅</Text>
          <Text style={styles.navLabelActive}>Approvals</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('AllOrders')}>
          <Text style={styles.navIcon}>📦</Text>
          <Text style={styles.navLabel}>Orders</Text>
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
  filterTabs: { flexDirection: 'row', backgroundColor: '#FFF', padding: 12, borderBottomWidth: 1, borderBottomColor: '#E5E7EB' },
  tab: { flex: 1, padding: 8, alignItems: 'center', borderRadius: 8 },
  tabActive: { backgroundColor: '#FF5722' },
  tabText: { fontSize: 10, fontWeight: '700', color: '#6B7280' },
  tabTextActive: { color: '#FFF' },
  list: { padding: 16, paddingBottom: 100 },
  card: { backgroundColor: '#FFF', borderRadius: 16, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: '#E5E7EB' },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between' },
  info: { flex: 1 },
  shopName: { fontSize: 16, fontWeight: '700', marginBottom: 4 },
  ownerName: { fontSize: 14, color: '#4B5563', marginBottom: 8 },
  meta: { fontSize: 12, color: '#6B7280', marginBottom: 2 },
  appImg: { width: 100, height: 70, borderRadius: 8, marginLeft: 12 },
  actions: { flexDirection: 'row', marginTop: 16, gap: 12 },
  btn: { flex: 1, padding: 12, borderRadius: 8, alignItems: 'center' },
  approveBtn: { backgroundColor: '#10B981' },
  rejectBtn: { backgroundColor: '#EF4444' },
  btnText: { color: '#FFF', fontWeight: '700', fontSize: 12 },
  empty: { textAlign: 'center', marginTop: 40, color: '#6B7280' },
  navBar: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 80, backgroundColor: '#FFFFFF', borderTopWidth: 1, borderTopColor: '#E5E7EB', flexDirection: 'row', paddingBottom: 20 },
  navItem: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  navIcon: { fontSize: 24, opacity: 0.4 },
  navIconActive: { fontSize: 24 },
  navLabel: { fontSize: 10, color: '#9CA3AF' },
  navLabelActive: { fontSize: 10, color: '#FF5722', fontWeight: '700' },
});
