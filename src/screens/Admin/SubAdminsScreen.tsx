import { useNavigation, useRoute } from '@react-navigation/native';
import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert, FlatList, KeyboardAvoidingView, Platform,
  RefreshControl, ScrollView, StyleSheet, Text,
  TouchableOpacity, View,
} from 'react-native';
import apiClient from '../../api/client';
import { AppButton } from '../../components/AppButton';
import { AppInput } from '../../components/AppInput';
import { EmptyState } from '../../components/EmptyState';
import { CardSkeleton } from '../../components/LoadingSkeleton';
import { User } from '../../types';
import { COLORS } from '../../utils/constants';

// ── Sub-Admins List ───────────────────────────────────────────────────────────
export const SubAdminsScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const [subAdmins, setSubAdmins] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await apiClient.get('/admin/sub-admins');
      setSubAdmins(Array.isArray(res.data) ? res.data : []);
    } catch { }
    finally { setLoading(false); setRefreshing(false); }
  }, []);

  useEffect(() => { load(); }, []);

  const handleToggle = async (id: number) => {
    try {
      await apiClient.post(`/admin/sub-admins/${id}/toggle`);
      load();
    } catch { Alert.alert('Error', 'Status update nahi ho saka'); }
  };

  const handleDelete = (id: number) => {
    Alert.alert('Delete', 'Sub-admin delete karein?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive', onPress: async () => {
          try { await apiClient.delete(`/admin/sub-admins/${id}`); load(); }
          catch { Alert.alert('Error', 'Delete nahi ho saka'); }
        }
      },
    ]);
  };

  const renderItem = ({ item }: { item: User }) => (
    <View style={S.card}>
      <View style={S.cardTop}>
        <View style={S.ava}>
          <Text style={S.avaT}>{item.name[0].toUpperCase()}</Text>
        </View>
        <View style={S.info}>
          <Text style={S.name}>{item.name}</Text>
          <Text style={S.sub}>{item.email ?? item.phone ?? '—'}</Text>
        </View>
        <View style={[S.badge, { backgroundColor: item.is_active ? '#DCFCE7' : '#FEE2E2' }]}>
          <Text style={[S.badgeT, { color: item.is_active ? '#16A34A' : '#DC2626' }]}>
            {item.is_active ? 'Active' : 'Inactive'}
          </Text>
        </View>
      </View>
      <View style={S.actions}>
        <TouchableOpacity style={S.editBtn} onPress={() => navigation.navigate('AddSubAdmin', { subAdmin: item })} activeOpacity={0.8}>
          <Text style={S.editBtnT}>✏️ Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[S.toggleBtn, { backgroundColor: item.is_active ? '#FEF2F2' : '#F0FDF4' }]}
          onPress={() => handleToggle(item.id)}
          activeOpacity={0.8}
        >
          <Text style={[S.toggleBtnT, { color: item.is_active ? '#DC2626' : '#16A34A' }]}>
            {item.is_active ? '⏸ Deactivate' : '▶ Activate'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={S.delBtn} onPress={() => handleDelete(item.id)} activeOpacity={0.8}>
          <Text style={S.delBtnT}>🗑️</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={S.root}>
      {loading ? (
        <View style={{ padding: 20 }}>{[1, 2, 3].map(i => <CardSkeleton key={i} />)}</View>
      ) : (
        <FlatList
          data={subAdmins}
          keyExtractor={item => String(item.id)}
          contentContainerStyle={S.list}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} colors={[COLORS.primary]} />}
          renderItem={renderItem}
          ListEmptyComponent={
            <EmptyState
              title="कोई Sub-Admin नहीं"
              subtitle="पहला sub-admin जोड़ें"
              actionLabel="Sub-Admin जोड़ें"
              onAction={() => navigation.navigate('AddSubAdmin', {})}
            />
          }
        />
      )}
      <TouchableOpacity style={S.fab} onPress={() => navigation.navigate('AddSubAdmin', {})} activeOpacity={0.85}>
        <Text style={S.fabT}>+</Text>
      </TouchableOpacity>
    </View>
  );
};

// ── Add/Edit Sub-Admin ────────────────────────────────────────────────────────
export const AddSubAdminScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const existing: User | undefined = route.params?.subAdmin;

  const [name, setName] = useState(existing?.name ?? '');
  const [email, setEmail] = useState(existing?.email ?? '');
  const [phone, setPhone] = useState(existing?.phone ?? '');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!name.trim()) { Alert.alert('Error', 'Naam zaroori hai'); return; }
    if (!existing && !password.trim()) { Alert.alert('Error', 'Password zaroori hai'); return; }
    setLoading(true);
    try {
      if (existing) {
        await apiClient.put(`/admin/sub-admins/${existing.id}`, { name, email: email || null, phone: phone || null, password: password || undefined });
      } else {
        await apiClient.post('/admin/sub-admins', { name, email: email || null, phone: phone || null, password });
      }
      Alert.alert('✅', existing ? 'Sub-admin update ho gaya!' : 'Sub-admin add ho gaya!');
      navigation.goBack();
    } catch (err: any) {
      Alert.alert('Error', err?.response?.data?.message ?? 'Kuch galat hua');
    } finally { setLoading(false); }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: '#F8FAFC' }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={S.formContent} keyboardShouldPersistTaps="handled">
        <View style={S.formCard}>
          <AppInput label="Full Name *" value={name} onChangeText={setName} placeholder="Mohan Kumar" />
          <AppInput label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" placeholder="mohan@example.com" />
          <AppInput label="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder="9876543210" />
          <AppInput
            label={existing ? 'New Password (optional)' : 'Password *'}
            value={password}
            onChangeText={setPassword}
            isPassword
            placeholder="••••••"
          />
          <View style={S.infoBox}>
            <Text style={S.infoText}>ℹ️ Sub-admin work entries add kar sakta hai, clients dekh sakta hai, payments manage kar sakta hai. Users manage nahi kar sakta.</Text>
          </View>
        </View>
        <AppButton title={existing ? 'Update Sub-Admin' : 'Add Sub-Admin'} onPress={handleSave} loading={loading} />
        <AppButton title="Cancel" onPress={() => navigation.goBack()} variant="outline" style={{ marginTop: 12 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const S = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F8FAFC' },
  list: { padding: 16, paddingBottom: 100 },
  card: {
    backgroundColor: '#fff', borderRadius: 16, padding: 14, marginBottom: 12,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
  },
  cardTop: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  ava: { width: 44, height: 44, borderRadius: 13, backgroundColor: '#F3E8FF', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  avaT: { color: '#7C3AED', fontWeight: '800', fontSize: 17 },
  info: { flex: 1 },
  name: { fontSize: 15, fontWeight: '700', color: '#0F172A' },
  sub: { fontSize: 12, color: '#94A3B8', marginTop: 2 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  badgeT: { fontSize: 11, fontWeight: '700' },
  actions: { flexDirection: 'row', gap: 8 },
  editBtn: { flex: 1, backgroundColor: '#EFF6FF', borderRadius: 10, paddingVertical: 8, alignItems: 'center' },
  editBtnT: { fontSize: 12, fontWeight: '600', color: '#3B82F6' },
  toggleBtn: { flex: 1, borderRadius: 10, paddingVertical: 8, alignItems: 'center' },
  toggleBtnT: { fontSize: 12, fontWeight: '600' },
  delBtn: { width: 38, height: 38, borderRadius: 10, backgroundColor: '#FEF2F2', alignItems: 'center', justifyContent: 'center' },
  delBtnT: { fontSize: 16 },
  fab: {
    position: 'absolute', bottom: 24, right: 20, width: 58, height: 58, borderRadius: 29,
    backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center',
    shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.4, shadowRadius: 12, elevation: 8,
  },
  fabT: { color: '#fff', fontSize: 30, fontWeight: '300', lineHeight: 34 },
  formContent: { padding: 20, paddingBottom: 40 },
  formCard: {
    backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
  },
  infoBox: { backgroundColor: '#EFF6FF', borderRadius: 12, padding: 12, marginTop: 4 },
  infoText: { fontSize: 12, color: '#3B82F6', lineHeight: 18 },
});
