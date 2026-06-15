import { useNavigation } from '@react-navigation/native';
import React, { useCallback, useEffect, useState } from 'react';
import {
  FlatList, RefreshControl, ScrollView,
  StyleSheet, Text, TouchableOpacity, View
} from 'react-native';
import { reportsApi, ReportData } from '../../api/reports';
import { AppInput } from '../../components/AppInput';
import { CardSkeleton } from '../../components/LoadingSkeleton';
import { Client, Payment, WorkEntry } from '../../types';
import { COLORS } from '../../utils/constants';
import { formatCurrency, formatDate, today } from '../../utils/helpers';

const FILTERS = [
  { label: 'Daily', value: 'daily' },
  { label: 'Monthly', value: 'monthly' },
  { label: 'Custom', value: 'custom' },
] as const;

const currentMonth = () => today().slice(0, 7);

export const ReportsScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const [data, setData] = useState<ReportData | null>(null);
  const [type, setType] = useState<'daily' | 'monthly' | 'custom'>('monthly');
  const [date, setDate] = useState(today());
  const [month, setMonth] = useState(currentMonth());
  const [fromDate, setFromDate] = useState(`${currentMonth()}-01`);
  const [toDate, setToDate] = useState(today());
  const [clientId, setClientId] = useState<number | undefined>();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await reportsApi.getReport({
        type,
        date,
        month,
        from_date: fromDate,
        to_date: toDate,
        client_id: clientId,
      });
      setData(res);
    } catch { }
    finally { setLoading(false); setRefreshing(false); }
  }, [type, date, month, fromDate, toDate, clientId]);

  useEffect(() => { load(); }, [load]);

  const rows = [
    ...(data?.work_entries ?? []).map(e => ({ id: `w-${e.id}`, kind: 'work' as const, date: e.work_date, item: e })),
    ...(data?.payments ?? []).map(p => ({ id: `p-${p.id}`, kind: 'payment' as const, date: p.payment_date, item: p })),
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  if (loading) return <View style={{ padding: 20 }}>{[1, 2, 3].map(i => <CardSkeleton key={i} />)}</View>;

  return (
    <FlatList
      style={S.root}
      data={rows}
      keyExtractor={item => item.id}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} colors={[COLORS.primary]} />}
      contentContainerStyle={S.list}
      ListHeaderComponent={
        <>
          <View style={S.filterRow}>
            {FILTERS.map(f => (
              <TouchableOpacity
                key={f.value}
                style={[S.filterBtn, type === f.value && S.filterBtnActive]}
                onPress={() => { setType(f.value); setLoading(true); }}
              >
                <Text style={[S.filterBtnT, type === f.value && S.filterBtnTActive]}>{f.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {type === 'daily' && <AppInput label="Date" value={date} onChangeText={setDate} placeholder="YYYY-MM-DD" />}
          {type === 'monthly' && <AppInput label="Month" value={month} onChangeText={setMonth} placeholder="YYYY-MM" />}
          {type === 'custom' && (
            <View style={S.dateRow}>
              <View style={{ flex: 1 }}><AppInput label="From" value={fromDate} onChangeText={setFromDate} placeholder="YYYY-MM-DD" /></View>
              <View style={{ width: 10 }} />
              <View style={{ flex: 1 }}><AppInput label="To" value={toDate} onChangeText={setToDate} placeholder="YYYY-MM-DD" /></View>
            </View>
          )}

          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={S.clientsStrip}>
            <TouchableOpacity style={[S.clientChip, !clientId && S.clientChipActive]} onPress={() => setClientId(undefined)}>
              <Text style={[S.clientChipT, !clientId && S.clientChipTActive]}>All</Text>
            </TouchableOpacity>
            {(data?.clients ?? []).map(client => (
              <TouchableOpacity
                key={client.id}
                style={[S.clientChip, clientId === client.id && S.clientChipActive]}
                onPress={() => setClientId(client.id)}
              >
                <Text style={[S.clientChipT, clientId === client.id && S.clientChipTActive]}>{client.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <View style={S.summary}>
            <View style={S.sumItem}>
              <Text style={S.sumLabel}>Work</Text>
              <Text style={[S.sumValue, { color: COLORS.danger }]}>{formatCurrency(data?.total_work ?? 0)}</Text>
            </View>
            <View style={S.sumDiv} />
            <View style={S.sumItem}>
              <Text style={S.sumLabel}>Payment</Text>
              <Text style={[S.sumValue, { color: COLORS.success }]}>{formatCurrency(data?.total_payment ?? 0)}</Text>
            </View>
            <View style={S.sumDiv} />
            <View style={S.sumItem}>
              <Text style={S.sumLabel}>Net Due</Text>
              <Text style={[S.sumValue, { color: COLORS.primary }]}>{formatCurrency((data?.total_work ?? 0) - (data?.total_payment ?? 0))}</Text>
            </View>
          </View>

          <Text style={S.sectionTitle}>Client Ledger</Text>
          {(data?.clients ?? []).slice(0, 8).map(client => (
            <TouchableOpacity
              key={client.id}
              style={S.ledgerLink}
              onPress={() => navigation.navigate('ClientLedger', { clientId: client.id, clientName: client.name })}
            >
              <View style={S.ava}><Text style={S.avaT}>{client.name[0].toUpperCase()}</Text></View>
              <View style={{ flex: 1 }}>
                <Text style={S.name}>{client.name}</Text>
                <Text style={S.sub}>{client.mobile}{client.village ? ` · ${client.village}` : ''}</Text>
              </View>
              <Text style={S.arrow}>Ledger</Text>
            </TouchableOpacity>
          ))}

          <Text style={S.sectionTitle}>Report Entries</Text>
        </>
      }
      renderItem={({ item }) => {
        const isWork = item.kind === 'work';
        const d = item.item as WorkEntry | Payment;
        const title = isWork ? ((d as WorkEntry).service?.name ?? 'Work') : 'Payment';
        const client = (d as any).client?.name ?? '—';
        const amount = isWork ? (d as WorkEntry).total_amount : (d as Payment).amount;
        return (
          <View style={S.row}>
            <View style={S.rowLeft}>
              <Text style={S.rowTitle}>{title}</Text>
              <Text style={S.rowSub}>{client} · {formatDate(item.date)}</Text>
            </View>
            <Text style={[S.rowAmount, { color: isWork ? COLORS.danger : COLORS.success }]}>
              {isWork ? '+' : '-'}{formatCurrency(amount)}
            </Text>
          </View>
        );
      }}
      ListEmptyComponent={<Text style={S.empty}>Is filter me data nahi mila</Text>}
    />
  );
};

export const ClientLedgerScreen: React.FC<{ route: any }> = ({ route }) => {
  const [data, setData] = useState<any>(null);
  const [fromDate, setFromDate] = useState(`${new Date().getFullYear()}-01-01`);
  const [toDate, setToDate] = useState(today());
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await reportsApi.getClientLedger(route.params.clientId, { from_date: fromDate, to_date: toDate });
      setData(res);
    } catch { }
    finally { setLoading(false); setRefreshing(false); }
  }, [route.params.clientId, fromDate, toDate]);

  useEffect(() => { load(); }, [load]);

  if (loading) return <View style={{ padding: 20 }}><CardSkeleton /><CardSkeleton /></View>;

  return (
    <FlatList
      style={S.root}
      data={data?.ledger ?? []}
      keyExtractor={(_, i) => String(i)}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} colors={[COLORS.primary]} />}
      contentContainerStyle={S.list}
      ListHeaderComponent={
        <>
          <View style={S.dateRow}>
            <View style={{ flex: 1 }}><AppInput label="From" value={fromDate} onChangeText={setFromDate} placeholder="YYYY-MM-DD" /></View>
            <View style={{ width: 10 }} />
            <View style={{ flex: 1 }}><AppInput label="To" value={toDate} onChangeText={setToDate} placeholder="YYYY-MM-DD" /></View>
          </View>
          <View style={S.summary}>
            <View style={S.sumItem}><Text style={S.sumLabel}>Work</Text><Text style={[S.sumValue, { color: COLORS.danger }]}>{formatCurrency(data?.total_work ?? 0)}</Text></View>
            <View style={S.sumDiv} />
            <View style={S.sumItem}><Text style={S.sumLabel}>Paid</Text><Text style={[S.sumValue, { color: COLORS.success }]}>{formatCurrency(data?.total_paid ?? 0)}</Text></View>
            <View style={S.sumDiv} />
            <View style={S.sumItem}><Text style={S.sumLabel}>Due</Text><Text style={[S.sumValue, { color: COLORS.primary }]}>{formatCurrency(data?.balance_due ?? 0)}</Text></View>
          </View>
        </>
      }
      renderItem={({ item }) => {
        const isWork = item.type === 'work';
        const d = item.data as any;
        return (
          <View style={S.row}>
            <View style={S.rowLeft}>
              <Text style={S.rowTitle}>{isWork ? (d.service?.name ?? 'Work') : 'Payment'}</Text>
              <Text style={S.rowSub}>{formatDate(item.date)} · Balance {formatCurrency(item.balance)}</Text>
            </View>
            <Text style={[S.rowAmount, { color: isWork ? COLORS.danger : COLORS.success }]}>
              {isWork ? '+' : '-'}{formatCurrency(isWork ? d.total_amount : d.amount)}
            </Text>
          </View>
        );
      }}
    />
  );
};

const S = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F8FAFC' },
  list: { padding: 16, paddingBottom: 40 },
  filterRow: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  filterBtn: { flex: 1, backgroundColor: '#fff', borderWidth: 1.5, borderColor: '#E2E8F0', borderRadius: 12, paddingVertical: 10, alignItems: 'center' },
  filterBtnActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  filterBtnT: { fontSize: 12, color: '#64748B', fontWeight: '700' },
  filterBtnTActive: { color: '#fff' },
  dateRow: { flexDirection: 'row' },
  clientsStrip: { marginBottom: 12 },
  clientChip: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 999, backgroundColor: '#fff', borderWidth: 1.5, borderColor: '#E2E8F0', marginRight: 8 },
  clientChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  clientChipT: { fontSize: 12, color: '#64748B', fontWeight: '700' },
  clientChipTActive: { color: '#fff' },
  summary: { flexDirection: 'row', backgroundColor: '#fff', borderRadius: 16, padding: 14, marginBottom: 16 },
  sumItem: { flex: 1, alignItems: 'center' },
  sumLabel: { fontSize: 10, color: '#94A3B8', marginBottom: 4 },
  sumValue: { fontSize: 14, fontWeight: '800' },
  sumDiv: { width: 1, backgroundColor: '#F1F5F9' },
  sectionTitle: { fontSize: 13, fontWeight: '800', color: '#64748B', textTransform: 'uppercase', marginBottom: 10, marginTop: 4 },
  ledgerLink: { backgroundColor: '#fff', borderRadius: 14, padding: 12, marginBottom: 8, flexDirection: 'row', alignItems: 'center' },
  ava: { width: 38, height: 38, borderRadius: 12, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  avaT: { fontSize: 14, color: '#2563EB', fontWeight: '800' },
  name: { fontSize: 13, color: '#0F172A', fontWeight: '700' },
  sub: { fontSize: 11, color: '#94A3B8', marginTop: 2 },
  arrow: { fontSize: 12, color: COLORS.primary, fontWeight: '800' },
  row: { backgroundColor: '#fff', borderRadius: 14, padding: 14, marginBottom: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  rowLeft: { flex: 1 },
  rowTitle: { fontSize: 13, fontWeight: '700', color: '#0F172A' },
  rowSub: { fontSize: 11, color: '#94A3B8', marginTop: 2 },
  rowAmount: { fontSize: 14, fontWeight: '800' },
  empty: { textAlign: 'center', color: '#94A3B8', paddingVertical: 20 },
});
