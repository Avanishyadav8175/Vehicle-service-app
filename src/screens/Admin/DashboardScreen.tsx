import { useNavigation } from '@react-navigation/native';
import React, { useCallback, useEffect, useState } from 'react';
import {
  Dimensions, RefreshControl, ScrollView,
  StyleSheet, Text, TouchableOpacity, View
} from 'react-native';
import { dashboardApi } from '../../api/dashboard';
import { CardSkeleton } from '../../components/LoadingSkeleton';
import { SimpleBarChart } from '../../components/SimpleBarChart';
import { useAuthStore } from '../../store/authStore';
import { DashboardData } from '../../types';
import { COLORS } from '../../utils/constants';
import { formatCurrency, formatDate } from '../../utils/helpers';

const { width } = Dimensions.get('window');

export const AdminDashboardScreen: React.FC = () => {
  const { user } = useAuthStore();
  const navigation = useNavigation<any>();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const res = await dashboardApi.getAdminDashboard();
      setData(res);
    } catch (e: any) {
      const msg = e?.response?.data?.message ?? e?.message ?? 'API error';
      setError(msg);
      console.log('Dashboard error:', msg, e?.response?.status);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { load(); }, []);

  if (loading) {
    return (
      <ScrollView style={S.bg} contentContainerStyle={{ padding: 20 }}>
        {[1, 2, 3].map(i => <CardSkeleton key={i} />)}
      </ScrollView>
    );
  }

  if (error) {
    return (
      <View style={S.errorWrap}>
        <Text style={S.errorIcon}>⚠️</Text>
        <Text style={S.errorTitle}>Data load nahi ho saka</Text>
        <Text style={S.errorMsg}>{error}</Text>
        <TouchableOpacity style={S.retryBtn} onPress={() => { setLoading(true); load(); }}>
          <Text style={S.retryBtnT}>🔄 Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const chartData = data?.chart_data?.map(d => ({
    label: d.month.slice(0, 3), work: d.work, paid: d.paid,
  })) ?? [];

  return (
    <ScrollView
      style={S.bg}
      contentContainerStyle={S.content}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => { setRefreshing(true); load(); }}
          colors={[COLORS.primary]}
          tintColor={COLORS.primary}
        />
      }
    >
      {/* Header */}
      <View style={S.header}>
        <View>
          <Text style={S.hi}>नमस्ते, {user?.name?.split(' ')[0]} 👋</Text>
          <Text style={S.biz}>{user?.business_name ?? 'Vehicle Service'}</Text>
        </View>
        <TouchableOpacity style={S.ava} onPress={() => navigation.navigate('AdminProfile')}>
          <Text style={S.avaT}>{(user?.name ?? 'A')[0].toUpperCase()}</Text>
        </TouchableOpacity>
      </View>

      {/* Hero Balance Card */}
      <View style={S.hero}>
        <Text style={S.heroLabel}>कुल बकाया राशि</Text>
        <Text style={S.heroVal}>{formatCurrency(data?.total_due ?? 0)}</Text>
        <View style={S.heroDivider} />
        <View style={S.heroRow}>
          {[
            { l: 'आज का काम', v: formatCurrency(data?.today_work ?? 0) },
            { l: 'इस महीने', v: formatCurrency(data?.month_work ?? 0) },
            { l: 'ग्राहक', v: String(data?.total_clients ?? 0) },
          ].map((item, i) => (
            <React.Fragment key={i}>
              {i > 0 && <View style={S.heroVDiv} />}
              <View style={S.heroItem}>
                <Text style={S.heroItemL}>{item.l}</Text>
                <Text style={S.heroItemV}>{item.v}</Text>
              </View>
            </React.Fragment>
          ))}
        </View>
      </View>

      {/* Quick Actions */}
      <View style={S.qaRow}>
        {[
          { e: '➕', l: 'काम जोड़ें', s: 'AddWorkEntry', p: {} },
          { e: '💰', l: 'भुगतान', s: 'AddPayment', p: {} },
          { e: '👥', l: 'ग्राहक', s: 'Clients', p: {} },
          { e: '🧾', l: 'इनवॉइस', s: 'CreateInvoice', p: {} },
        ].map((a, i) => (
          <TouchableOpacity key={i} style={S.qaBtn} onPress={() => navigation.navigate(a.s, a.p)} activeOpacity={0.75}>
            <View style={S.qaIcon}><Text style={{ fontSize: 24 }}>{a.e}</Text></View>
            <Text style={S.qaLabel}>{a.l}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Stats */}
      <View style={S.statsRow}>
        {[
          { l: 'कुल काम', v: formatCurrency(data?.total_work ?? 0), c: '#F97316', bg: '#FFF7ED', b: '#FED7AA' },
          { l: 'कुल भुगतान', v: formatCurrency(data?.total_paid ?? 0), c: '#22C55E', bg: '#F0FDF4', b: '#BBF7D0' },
        ].map((s, i) => (
          <View key={i} style={[S.statCard, { backgroundColor: s.bg, borderColor: s.b }]}>
            <Text style={[S.statVal, { color: s.c }]}>{s.v}</Text>
            <Text style={S.statLabel}>{s.l}</Text>
          </View>
        ))}
      </View>

      {/* Chart */}
      {chartData.length > 0 && (
        <View style={S.card}>
          <Text style={S.cardTitle}>मासिक अवलोकन</Text>
          <SimpleBarChart data={chartData} />
        </View>
      )}

      {/* Pending Clients */}
      {(data?.clients_with_due?.length ?? 0) > 0 && (
        <View style={S.card}>
          <View style={S.cardHead}>
            <Text style={S.cardTitle}>बकाया ग्राहक</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Clients')}>
              <Text style={S.seeAll}>सभी →</Text>
            </TouchableOpacity>
          </View>
          {data?.clients_with_due?.map((c, i) => (
            <TouchableOpacity
              key={i}
              style={S.row}
              onPress={() => navigation.navigate('ClientDetail', { clientId: c.id })}
              activeOpacity={0.7}
            >
              <View style={[S.rowAva, { backgroundColor: '#FEF3C7' }]}>
                <Text style={[S.rowAvaT, { color: '#D97706' }]}>{c.name[0].toUpperCase()}</Text>
              </View>
              <View style={S.rowInfo}>
                <Text style={S.rowName}>{c.name}</Text>
                <Text style={S.rowSub}>{c.village ?? ''}</Text>
              </View>
              <View>
                <Text style={S.redAmt}>{formatCurrency(c.balance_due)}</Text>
                <Text style={S.redLabel}>बकाया</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Recent Entries */}
      {(data?.recent_entries?.length ?? 0) > 0 && (
        <View style={S.card}>
          <View style={S.cardHead}>
            <Text style={S.cardTitle}>हाल की एंट्री</Text>
            <TouchableOpacity onPress={() => navigation.navigate('WorkEntries')}>
              <Text style={S.seeAll}>सभी →</Text>
            </TouchableOpacity>
          </View>
          {data?.recent_entries?.map((e, i) => (
            <View key={i} style={S.row}>
              <View style={[S.rowAva, { backgroundColor: '#EFF6FF' }]}>
                <Text style={{ fontSize: 18 }}>📋</Text>
              </View>
              <View style={S.rowInfo}>
                <Text style={S.rowName}>{e.client?.name ?? '—'}</Text>
                <Text style={S.rowSub}>{e.service?.name ?? '—'} · {formatDate(e.work_date)}</Text>
              </View>
              <Text style={S.greenAmt}>{formatCurrency(e.total_amount)}</Text>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
};

const S = StyleSheet.create({
  bg: { flex: 1, backgroundColor: '#F8FAFC' },
  content: { paddingBottom: 100 },

  errorWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, backgroundColor: '#F8FAFC' },
  errorIcon: { fontSize: 48, marginBottom: 16 },
  errorTitle: { fontSize: 18, fontWeight: '700', color: '#0F172A', marginBottom: 8 },
  errorMsg: { fontSize: 13, color: '#64748B', textAlign: 'center', marginBottom: 24 },
  retryBtn: { backgroundColor: COLORS.primary, borderRadius: 14, paddingHorizontal: 32, paddingVertical: 12 },
  retryBtnT: { color: '#fff', fontSize: 15, fontWeight: '700' },

  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12 },
  hi: { fontSize: 20, fontWeight: '800', color: '#0F172A' },
  biz: { fontSize: 13, color: '#64748B', marginTop: 2 },
  ava: { width: 42, height: 42, borderRadius: 21, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  avaT: { color: '#fff', fontWeight: '800', fontSize: 16 },

  hero: { marginHorizontal: 20, marginBottom: 16, backgroundColor: '#1E293B', borderRadius: 20, padding: 20 },
  heroLabel: { fontSize: 13, color: '#94A3B8', marginBottom: 4 },
  heroVal: { fontSize: 34, fontWeight: '800', color: '#F1F5F9', marginBottom: 16 },
  heroDivider: { height: 1, backgroundColor: '#334155', marginBottom: 16 },
  heroRow: { flexDirection: 'row', justifyContent: 'space-between' },
  heroVDiv: { width: 1, backgroundColor: '#334155' },
  heroItem: { flex: 1, alignItems: 'center' },
  heroItemL: { fontSize: 11, color: '#94A3B8', marginBottom: 4 },
  heroItemV: { fontSize: 14, fontWeight: '700', color: '#F1F5F9' },

  qaRow: { flexDirection: 'row', paddingHorizontal: 20, marginBottom: 16, gap: 10 },
  qaBtn: { flex: 1, alignItems: 'center' },
  qaIcon: { width: 54, height: 54, borderRadius: 16, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', marginBottom: 6, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 3 },
  qaLabel: { fontSize: 11, color: '#475569', fontWeight: '600', textAlign: 'center' },

  statsRow: { flexDirection: 'row', paddingHorizontal: 20, gap: 12, marginBottom: 16 },
  statCard: { flex: 1, borderRadius: 16, padding: 16, borderWidth: 1.5 },
  statVal: { fontSize: 18, fontWeight: '800', marginBottom: 4 },
  statLabel: { fontSize: 12, color: '#64748B' },

  card: { marginHorizontal: 20, marginBottom: 16, backgroundColor: '#fff', borderRadius: 16, padding: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 2 },
  cardHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  cardTitle: { fontSize: 15, fontWeight: '700', color: '#0F172A' },
  seeAll: { fontSize: 13, color: COLORS.primary, fontWeight: '600' },

  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  rowAva: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  rowAvaT: { fontWeight: '700', fontSize: 15 },
  rowInfo: { flex: 1 },
  rowName: { fontSize: 14, fontWeight: '600', color: '#0F172A' },
  rowSub: { fontSize: 12, color: '#94A3B8', marginTop: 2 },
  redAmt: { fontSize: 14, fontWeight: '700', color: '#EF4444', textAlign: 'right' },
  redLabel: { fontSize: 10, color: '#94A3B8', textAlign: 'right', marginTop: 2 },
  greenAmt: { fontSize: 14, fontWeight: '700', color: '#22C55E' },
});
