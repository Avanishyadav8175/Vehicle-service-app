import React, { useCallback, useEffect, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { dashboardApi } from '../../api/dashboard';
import { CardSkeleton } from '../../components/LoadingSkeleton';
import { SimpleBarChart } from '../../components/SimpleBarChart';
import { BORDER_RADIUS, COLORS, SPACING } from '../../utils/constants';
import { formatCurrency } from '../../utils/helpers';

const FILTERS = [
  { label: 'Yearly', value: 'yearly' },
  { label: 'Monthly', value: 'monthly' },
  { label: 'Daily', value: 'daily' },
] as const;

export const AnalyticsScreen: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [filter, setFilter] = useState<'yearly' | 'monthly' | 'daily'>('yearly');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const now = new Date();
    try {
      const res = await dashboardApi.getAnalytics({
        filter,
        year: now.getFullYear(),
        month: now.getMonth() + 1,
        date: now.toISOString().slice(0, 10),
      });
      setData(res);
    }
    catch { } finally { setLoading(false); setRefreshing(false); }
  }, [filter]);

  useEffect(() => { load(); }, [load]);

  if (loading) return <View style={{ padding: SPACING.md }}>{[1, 2, 3].map(i => <CardSkeleton key={i} />)}</View>;

  const chartData = data?.chart_data?.map((d: any) => ({
    label: d.month.slice(0, 3),
    work: d.work,
    paid: d.paid,
  })) ?? [];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} colors={[COLORS.primary]} />}>

      <Text style={styles.title}>Analytics — {data?.period_label ?? new Date().getFullYear()}</Text>

      <View style={styles.filterRow}>
        {FILTERS.map(item => (
          <TouchableOpacity
            key={item.value}
            style={[styles.filterBtn, filter === item.value && styles.filterBtnActive]}
            onPress={() => { setFilter(item.value); setLoading(true); }}
          >
            <Text style={[styles.filterText, filter === item.value && styles.filterTextActive]}>{item.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.summaryGrid}>
        {[
          { l: 'Work', v: formatCurrency(data?.filtered_work ?? 0), c: COLORS.danger },
          { l: 'Paid', v: formatCurrency(data?.filtered_paid ?? 0), c: COLORS.success },
          { l: 'Due', v: formatCurrency(data?.filtered_due ?? 0), c: COLORS.primary },
          { l: 'Collection', v: `${data?.collection_rate ?? 0}%`, c: COLORS.info },
        ].map((s, i) => (
          <View key={i} style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>{s.l}</Text>
            <Text style={[styles.summaryValue, { color: s.c }]}>{s.v}</Text>
          </View>
        ))}
      </View>

      {chartData.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Monthly Income vs Paid</Text>
          <SimpleBarChart data={chartData} />
        </View>
      )}

      {data?.top_services?.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Top Services</Text>
          {data.top_services.map((s: any, i: number) => (
            <View key={i} style={styles.row}>
              <View style={styles.rank}><Text style={styles.rankText}>{i + 1}</Text></View>
              <View style={styles.rowInfo}>
                <Text style={styles.rowName}>{s.name}</Text>
                <Text style={styles.rowSub}>{s.job_count} jobs · {s.total_qty} {s.unit}</Text>
              </View>
              <Text style={styles.rowAmount}>{formatCurrency(s.revenue)}</Text>
            </View>
          ))}
        </View>
      )}

      {data?.top_clients?.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Top Clients</Text>
          {data.top_clients.map((c: any, i: number) => (
            <View key={i} style={styles.row}>
              <View style={styles.rank}><Text style={styles.rankText}>{i + 1}</Text></View>
              <View style={styles.rowInfo}>
                <Text style={styles.rowName}>{c.name}</Text>
                <Text style={styles.rowSub}>{c.village} · {c.job_count} jobs</Text>
              </View>
              <View style={styles.rowRight}>
                <Text style={styles.rowAmount}>{formatCurrency(c.total_work)}</Text>
                {c.due > 0 && <Text style={styles.rowDue}>Due: {formatCurrency(c.due)}</Text>}
              </View>
            </View>
          ))}
        </View>
      )}

      {data?.late_payers?.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Late Payers</Text>
          {data.late_payers.slice(0, 8).map((c: any, i: number) => (
            <View key={i} style={styles.row}>
              <View style={styles.rank}><Text style={styles.rankText}>{i + 1}</Text></View>
              <View style={styles.rowInfo}>
                <Text style={styles.rowName}>{c.name}</Text>
                <Text style={styles.rowSub}>{c.days_pending} days pending · {c.risk}</Text>
              </View>
              <Text style={[styles.rowAmount, { color: COLORS.danger }]}>{formatCurrency(c.due)}</Text>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.md, paddingBottom: 40 },
  title: { fontSize: 18, fontWeight: 'bold', color: COLORS.text, marginBottom: SPACING.md },
  filterRow: { flexDirection: 'row', gap: 8, marginBottom: SPACING.md },
  filterBtn: { flex: 1, alignItems: 'center', paddingVertical: 10, backgroundColor: '#fff', borderRadius: 12, borderWidth: 1.5, borderColor: COLORS.border },
  filterBtnActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  filterText: { fontSize: 12, fontWeight: '700', color: COLORS.textSecondary },
  filterTextActive: { color: '#fff' },
  summaryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: SPACING.md },
  summaryCard: { width: '48%', backgroundColor: COLORS.white, borderRadius: BORDER_RADIUS.md, padding: SPACING.md },
  summaryLabel: { fontSize: 11, color: COLORS.textSecondary, marginBottom: 4 },
  summaryValue: { fontSize: 15, fontWeight: '800' },
  card: {
    backgroundColor: COLORS.white, borderRadius: BORDER_RADIUS.md, padding: SPACING.md, marginBottom: SPACING.md,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 2,
  },
  cardTitle: { fontSize: 14, fontWeight: '600', color: COLORS.text, marginBottom: SPACING.sm },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  rank: { width: 24, height: 24, borderRadius: 12, backgroundColor: COLORS.primaryLight, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  rankText: { fontSize: 11, fontWeight: 'bold', color: COLORS.primary },
  rowInfo: { flex: 1 },
  rowName: { fontSize: 13, fontWeight: '600', color: COLORS.text },
  rowSub: { fontSize: 11, color: COLORS.textSecondary, marginTop: 1 },
  rowRight: { alignItems: 'flex-end' },
  rowAmount: { fontSize: 13, fontWeight: 'bold', color: COLORS.text },
  rowDue: { fontSize: 11, color: COLORS.danger, marginTop: 2 },
});
