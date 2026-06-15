import { useNavigation } from '@react-navigation/native';
import React, { useCallback, useEffect, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { dashboardApi } from '../../api/dashboard';
import { CardSkeleton } from '../../components/LoadingSkeleton';
import { useAuthStore } from '../../store/authStore';
import { ClientDashboard } from '../../types';
import { COLORS } from '../../utils/constants';
import { formatCurrency, formatDate } from '../../utils/helpers';

export const ClientDashboardScreen: React.FC = () => {
  const { user } = useAuthStore();
  const navigation = useNavigation<any>();
  const [data, setData] = useState<ClientDashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try { const res = await dashboardApi.getClientDashboard(); setData(res); }
    catch { } finally { setLoading(false); setRefreshing(false); }
  }, []);

  useEffect(() => { load(); }, []);

  if (loading) return <View style={{ padding: 20 }}>{[1, 2, 3].map(i => <CardSkeleton key={i} />)}</View>;

  const balance = data?.balance ?? 0;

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
          <Text style={S.sub}>आपका हिसाब</Text>
        </View>
        <TouchableOpacity style={S.ava} onPress={() => navigation.navigate('Profile')}>
          <Text style={S.avaT}>{(user?.name ?? 'C')[0].toUpperCase()}</Text>
        </TouchableOpacity>
      </View>

      {/* Balance Card */}
      <View style={[S.balCard, { backgroundColor: balance > 0 ? '#1E293B' : '#064E3B' }]}>
        <Text style={S.balLabel}>बकाया राशि</Text>
        <Text style={S.balVal}>{formatCurrency(balance)}</Text>
        <View style={S.balDivider} />
        <View style={S.balRow}>
          <View style={S.balItem}>
            <Text style={S.balItemL}>कुल काम</Text>
            <Text style={S.balItemV}>{formatCurrency(data?.total_work ?? 0)}</Text>
          </View>
          <View style={S.balVDiv} />
          <View style={S.balItem}>
            <Text style={S.balItemL}>कुल भुगतान</Text>
            <Text style={[S.balItemV, { color: '#4ADE80' }]}>{formatCurrency(data?.total_paid ?? 0)}</Text>
          </View>
        </View>
      </View>

      {/* Quick Nav */}
      <View style={S.navRow}>
        {[
          { e: '📒', l: 'हिसाब', s: 'Ledger' },
          { e: '🧾', l: 'इनवॉइस', s: 'Invoices' },
          { e: '💰', l: 'भुगतान', s: 'Payments' },
          { e: '💬', l: 'संदेश', s: 'Messages' },
        ].map((n, i) => (
          <TouchableOpacity key={i} style={S.navBtn} onPress={() => navigation.navigate(n.s)} activeOpacity={0.75}>
            <View style={S.navIcon}><Text style={{ fontSize: 22 }}>{n.e}</Text></View>
            <Text style={S.navLabel}>{n.l}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Recent Work */}
      {(data?.recent_entries?.length ?? 0) > 0 && (
        <View style={S.card}>
          <View style={S.cardHead}>
            <Text style={S.cardTitle}>हाल का काम</Text>
            <TouchableOpacity onPress={() => navigation.navigate('ClientWorkHistory')}>
              <Text style={S.seeAll}>सभी →</Text>
            </TouchableOpacity>
          </View>
          {data?.recent_entries?.map((e, i) => (
            <View key={i} style={S.row}>
              <View style={S.rowIcon}><Text style={{ fontSize: 18 }}>📋</Text></View>
              <View style={S.rowInfo}>
                <Text style={S.rowName}>{e.service?.name ?? '—'}</Text>
                <Text style={S.rowSub}>{formatDate(e.work_date)} · {e.quantity} {e.service?.unit ?? ''}</Text>
              </View>
              <Text style={S.redAmt}>{formatCurrency(e.total_amount)}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Recent Payments */}
      {(data?.recent_payments?.length ?? 0) > 0 && (
        <View style={S.card}>
          <View style={S.cardHead}>
            <Text style={S.cardTitle}>हाल के भुगतान</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Payments')}>
              <Text style={S.seeAll}>सभी →</Text>
            </TouchableOpacity>
          </View>
          {data?.recent_payments?.map((p, i) => (
            <View key={i} style={S.row}>
              <View style={[S.rowIcon, { backgroundColor: '#F0FDF4' }]}><Text style={{ fontSize: 18 }}>💰</Text></View>
              <View style={S.rowInfo}>
                <Text style={S.rowName}>{p.payment_method}</Text>
                <Text style={S.rowSub}>{formatDate(p.payment_date)}</Text>
              </View>
              <Text style={S.greenAmt}>{formatCurrency(p.amount)}</Text>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
};

const S = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F8FAFC' },
  content: { paddingBottom: 100 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, paddingBottom: 12 },
  hi: { fontSize: 20, fontWeight: '800', color: '#0F172A' },
  sub: { fontSize: 13, color: '#64748B', marginTop: 2 },
  ava: { width: 42, height: 42, borderRadius: 21, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  avaT: { color: '#fff', fontWeight: '800', fontSize: 16 },

  balCard: { marginHorizontal: 20, marginBottom: 16, borderRadius: 20, padding: 20 },
  balLabel: { fontSize: 13, color: '#94A3B8', marginBottom: 4 },
  balVal: { fontSize: 34, fontWeight: '800', color: '#F1F5F9', marginBottom: 16 },
  balDivider: { height: 1, backgroundColor: '#334155', marginBottom: 16 },
  balRow: { flexDirection: 'row' },
  balItem: { flex: 1, alignItems: 'center' },
  balItemL: { fontSize: 11, color: '#94A3B8', marginBottom: 4 },
  balItemV: { fontSize: 15, fontWeight: '700', color: '#F1F5F9' },
  balVDiv: { width: 1, backgroundColor: '#334155' },

  navRow: { flexDirection: 'row', paddingHorizontal: 20, marginBottom: 16, gap: 10 },
  navBtn: { flex: 1, alignItems: 'center' },
  navIcon: { width: 54, height: 54, borderRadius: 16, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', marginBottom: 6, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 3 },
  navLabel: { fontSize: 11, color: '#475569', fontWeight: '600', textAlign: 'center' },

  card: { marginHorizontal: 20, marginBottom: 16, backgroundColor: '#fff', borderRadius: 16, padding: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 2 },
  cardHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  cardTitle: { fontSize: 15, fontWeight: '700', color: '#0F172A' },
  seeAll: { fontSize: 13, color: COLORS.primary, fontWeight: '600' },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  rowIcon: { width: 38, height: 38, borderRadius: 10, backgroundColor: '#FFF7ED', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  rowInfo: { flex: 1 },
  rowName: { fontSize: 14, fontWeight: '600', color: '#0F172A' },
  rowSub: { fontSize: 12, color: '#94A3B8', marginTop: 2 },
  redAmt: { fontSize: 14, fontWeight: '700', color: '#EF4444' },
  greenAmt: { fontSize: 14, fontWeight: '700', color: '#22C55E' },
});
