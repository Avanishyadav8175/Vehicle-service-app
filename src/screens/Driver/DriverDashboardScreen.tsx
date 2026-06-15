import { useNavigation } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import React, { useCallback, useEffect, useState } from 'react';
import { Alert, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { authApi } from '../../api/auth';
import { dashboardApi } from '../../api/dashboard';
import { workEntriesApi } from '../../api/workEntries';
import { CardSkeleton } from '../../components/LoadingSkeleton';
import { useAuthStore } from '../../store/authStore';
import { DriverDashboard } from '../../types';
import { COLORS } from '../../utils/constants';
import { formatCurrency, formatDate } from '../../utils/helpers';

export const DriverDashboardScreen: React.FC = () => {
  const { user, clearAuth } = useAuthStore();
  const navigation = useNavigation<any>();
  const [data, setData] = useState<DriverDashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try { const res = await dashboardApi.getDriverDashboard(); setData(res); }
    catch { } finally { setLoading(false); setRefreshing(false); }
  }, []);

  useEffect(() => { load(); }, []);

  const handleUpload = async (id: number) => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') { Alert.alert('Permission chahiye', 'Gallery access allow karein'); return; }
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.8 });
    if (!result.canceled && result.assets[0]) {
      const fd = new FormData();
      fd.append('photo', { uri: result.assets[0].uri, type: 'image/jpeg', name: 'photo.jpg' } as any);
      try { await workEntriesApi.uploadPhoto(id, fd); Alert.alert('✅', 'Photo upload ho gayi!'); }
      catch { Alert.alert('Error', 'Upload fail ho gayi'); }
    }
  };

  if (loading) return <View style={{ padding: 20 }}>{[1, 2, 3].map(i => <CardSkeleton key={i} />)}</View>;

  return (
    <ScrollView
      style={S.root}
      contentContainerStyle={S.content}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} colors={[COLORS.primary]} tintColor={COLORS.primary} />}
    >
      {/* Header */}
      <View style={S.header}>
        <View>
          <Text style={S.hi}>नमस्ते, {user?.name?.split(' ')[0]} 👋</Text>
          <Text style={S.sub}>Driver Panel</Text>
        </View>
        <TouchableOpacity style={S.logoutBtn} onPress={async () => { try { await authApi.logout(); } catch { } await clearAuth(); }}>
          <Text style={S.logoutT}>🚪</Text>
        </TouchableOpacity>
      </View>

      {/* Stats */}
      <View style={S.statsRow}>
        {[
          { l: 'कुल काम', v: String(data?.total_jobs ?? 0), c: '#3B82F6', bg: '#EFF6FF' },
          { l: 'इस महीने', v: String(data?.month_jobs ?? 0), c: '#F97316', bg: '#FFF7ED' },
          { l: 'काम की कीमत', v: formatCurrency(data?.total_earning ?? 0), c: '#22C55E', bg: '#F0FDF4' },
        ].map((s, i) => (
          <View key={i} style={[S.statCard, { backgroundColor: s.bg }]}>
            <Text style={[S.statVal, { color: s.c }]}>{s.v}</Text>
            <Text style={S.statLabel}>{s.l}</Text>
          </View>
        ))}
      </View>

      {/* Recent Work */}
      <View style={S.card}>
        <View style={S.cardHead}>
          <Text style={S.cardTitle}>हाल का काम</Text>
          <TouchableOpacity onPress={() => navigation.navigate('MyWork')}>
            <Text style={S.seeAll}>सभी →</Text>
          </TouchableOpacity>
        </View>
        {(data?.recent_work?.length ?? 0) === 0 ? (
          <Text style={S.empty}>अभी कोई काम assign नहीं हुआ</Text>
        ) : (
          data?.recent_work?.map((e, i) => (
            <View key={i} style={S.workRow}>
              <View style={S.workInfo}>
                <Text style={S.workClient}>{e.client?.name ?? '—'}</Text>
                <Text style={S.workService}>{e.service?.name ?? '—'} · {formatDate(e.work_date)}</Text>
                <Text style={S.workMeta}>{e.quantity} {e.service?.unit ?? ''} {e.tractor ? `· ${e.tractor.name}` : ''}</Text>
              </View>
              <View style={S.workRight}>
                <Text style={S.workAmt}>{formatCurrency(e.total_amount)}</Text>
                <TouchableOpacity style={S.uploadBtn} onPress={() => handleUpload(e.id)}>
                  <Text style={S.uploadT}>📷</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
};

const S = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F8FAFC' },
  content: { paddingBottom: 100 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, paddingBottom: 12 },
  hi: { fontSize: 20, fontWeight: '800', color: '#0F172A' },
  sub: { fontSize: 13, color: '#64748B', marginTop: 2 },
  logoutBtn: { width: 42, height: 42, borderRadius: 21, backgroundColor: '#FEF2F2', alignItems: 'center', justifyContent: 'center' },
  logoutT: { fontSize: 20 },

  statsRow: { flexDirection: 'row', paddingHorizontal: 20, gap: 10, marginBottom: 16 },
  statCard: { flex: 1, borderRadius: 14, padding: 12, alignItems: 'center' },
  statVal: { fontSize: 16, fontWeight: '800', marginBottom: 4 },
  statLabel: { fontSize: 10, color: '#64748B', textAlign: 'center' },

  card: { marginHorizontal: 20, backgroundColor: '#fff', borderRadius: 16, padding: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 2 },
  cardHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  cardTitle: { fontSize: 15, fontWeight: '700', color: '#0F172A' },
  seeAll: { fontSize: 13, color: COLORS.primary, fontWeight: '600' },
  empty: { fontSize: 14, color: '#94A3B8', textAlign: 'center', paddingVertical: 20 },

  workRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  workInfo: { flex: 1 },
  workClient: { fontSize: 14, fontWeight: '700', color: '#0F172A' },
  workService: { fontSize: 12, color: '#64748B', marginTop: 2 },
  workMeta: { fontSize: 11, color: '#94A3B8', marginTop: 2 },
  workRight: { alignItems: 'flex-end', gap: 8 },
  workAmt: { fontSize: 14, fontWeight: '800', color: '#22C55E' },
  uploadBtn: { backgroundColor: '#EFF6FF', borderRadius: 10, paddingHorizontal: 10, paddingVertical: 6 },
  uploadT: { fontSize: 16 },
});
