import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  FlatList,
  Image,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../auth/AuthProvider';
import { getUserProfile, updateUserProfile } from '../../../../shared-configs/authHelpers.js';
import { SHOP_APPLICATION_FIELDS } from '../../../../shared-configs/shopApplicationFields.js';
import supabase from '../../lib/supabase';

export default function ProfileScreen() {
  const { user, signOut } = useAuth();
  const navigation = useNavigation();
  const [profile, setProfile] = useState(null);
  const [orders, setOrders] = useState([]);
  const [application, setApplication] = useState(null);
  const [editing, setEditing] = useState(false);
  const [applyOpen, setApplyOpen] = useState(false);
  
  const [form, setForm] = useState({ name: '', phone: '', address: '' });
  const [appForm, setAppForm] = useState({});
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    loadAll();
  }, [user]);

  async function loadAll() {
    if (!user) return;
    const { profile: p } = await getUserProfile(user.id);
    setProfile(p);
    setForm({ name: p?.name || '', phone: p?.phone || '', address: p?.address || '' });

    const { data: ord } = await supabase
      .from('orders')
      .select('*')
      .eq('customer_id', user.id)
      .order('created_at', { ascending: false })
      .limit(5);
    setOrders(ord || []);

    const { data: app } = await supabase.from('shop_applications').select('*').eq('user_id', user.id).single();
    setApplication(app);
  }

  async function saveProfile() {
    setLoading(true);
    await updateUserProfile(user.id, form);
    setLoading(false);
    setEditing(false);
    setMessage('Profile saved!');
    setTimeout(() => setMessage(''), 3000);
  }

  async function submitApplication() {
    setLoading(true);
    // Note: Image upload in React Native requires specific handling (e.g., expo-image-picker)
    // For this guide, we assume the data is gathered correctly.
    const payload = { ...appForm, user_id: user.id };
    const { error } = await supabase.from('shop_applications').insert(payload);
    
    setLoading(false);
    if (error) {
      Alert.alert('Error', error.message);
      return;
    }
    
    setApplyOpen(false);
    setMessage('Application submitted!');
    loadAll();
  }

  return (
    <ScrollView style={styles.container}>
      {message ? (
        <View style={styles.banner}>
          <Text style={styles.bannerText}>{message}</Text>
        </View>
      ) : null}

      <View style={styles.card}>
        <View style={styles.row}>
          <Text style={styles.title}>Profile Info</Text>
          <TouchableOpacity onPress={() => setEditing(!editing)}>
            <Text style={styles.linkText}>{editing ? 'Cancel' : 'Edit'}</Text>
          </TouchableOpacity>
        </View>

        {editing ? (
          <View>
            <View style={styles.inputGroup}>
               <Text style={styles.label}>Name</Text>
               <TextInput style={styles.input} value={form.name} onChangeText={t => setForm({ ...form, name: t })} />
            </View>
            <View style={styles.inputGroup}>
               <Text style={styles.label}>Phone</Text>
               <TextInput style={styles.input} value={form.phone} onChangeText={t => setForm({ ...form, phone: t })} />
            </View>
            <View style={styles.inputGroup}>
               <Text style={styles.label}>Address</Text>
               <TextInput style={styles.input} value={form.address} onChangeText={t => setForm({ ...form, address: t })} />
            </View>
            <TouchableOpacity style={styles.button} onPress={saveProfile} disabled={loading}>
              <Text style={styles.buttonText}>{loading ? 'Saving...' : 'Save'}</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View>
            <Text style={styles.infoText}>Name: {profile?.name}</Text>
            <Text style={styles.infoText}>Email: {user?.email}</Text>
            <Text style={styles.infoText}>Phone: {profile?.phone || 'Not set'}</Text>
            <Text style={styles.infoText}>Address: {profile?.address || 'Not set'}</Text>
          </View>
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.title}>Shop Owner</Text>
        {application ? (
          <View style={[styles.statusBox, styles[`status_${application.status}`]]}>
             <Text style={styles.statusText}>Status: {application.status.toUpperCase()}</Text>
          </View>
        ) : (
          <>
            {!applyOpen ? (
              <TouchableOpacity style={styles.button} onPress={() => setApplyOpen(true)}>
                <Text style={styles.buttonText}>Apply to Sell</Text>
              </TouchableOpacity>
            ) : (
              <View>
                {SHOP_APPLICATION_FIELDS.map(field => (
                  <View key={field.key} style={styles.inputGroup}>
                    <Text style={styles.label}>{field.label}</Text>
                    {field.type !== 'image' && (
                      <TextInput
                        style={styles.input}
                        placeholder={field.placeholder}
                        onChangeText={t => setAppForm({ ...appForm, [field.key]: t })}
                      />
                    )}
                    {/* Placeholder for Image Picker on Mobile */}
                  </View>
                ))}
                <TouchableOpacity style={styles.button} onPress={submitApplication} disabled={loading}>
                  <Text style={styles.buttonText}>Submit</Text>
                </TouchableOpacity>
              </View>
            )}
          </>
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.title}>Recent Orders</Text>
        {orders.map(item => (
          <TouchableOpacity
            key={item.id}
            style={styles.orderRow}
            onPress={() => navigation.navigate('OrderStatus', { orderId: item.id })}
          >
            <Text style={styles.orderId}>#{item.id.slice(0, 8)}</Text>
            <Text style={styles.orderStatus}>{item.status}</Text>
            <Text style={styles.orderTotal}>Rs. {item.total}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={[styles.button, { margin: 16, backgroundColor: '#F3F4F6' }]} onPress={signOut}>
        <Text style={[styles.buttonText, { color: '#EF4444' }]}>Log Out</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  banner: {
    backgroundColor: '#D1FAE5',
    padding: 12,
    alignItems: 'center',
  },
  bannerText: {
    color: '#065F46',
    fontWeight: '700',
  },
  card: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: 16,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  linkText: {
    color: '#FF5722',
    fontWeight: '600',
  },
  infoText: {
    marginBottom: 8,
    fontSize: 14,
    color: '#4B5563',
  },
  inputGroup: {
    marginBottom: 12,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: '#6B7280',
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    padding: 8,
    fontSize: 14,
  },
  button: {
    backgroundColor: '#FF5722',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  statusBox: {
    padding: 12,
    borderRadius: 8,
  },
  status_pending: { backgroundColor: '#FFFBEB' },
  status_approved: { backgroundColor: '#ECFDF5' },
  statusText: { fontWeight: '700', textAlign: 'center' },
  orderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  orderId: { fontWeight: '600' },
  orderStatus: { color: '#6B7280' },
  orderTotal: { color: '#FF5722', fontWeight: '700' },
});
