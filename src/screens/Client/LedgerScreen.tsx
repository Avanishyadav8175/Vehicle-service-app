import React, { useCallback, useEffect, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { ledgerApi } from '../../api/services';
import { EmptyState } from '../../components/EmptyState';
import { CardSkeleton } from '../../components/LoadingSkeleton';
import { LedgerItem } from '../../types';
import { COLORS } from '../../utils/constants';
import { formatCurrency, formatDate } from '../../utils/helpers';

export const LedgerScreen: React.FC = () => {
  const [items, setItems] = useState<LedgerItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try { const res = await ledgerApi.getClientLedger(); setItems(res); }
    catch { } finally { setLoading(false); setRefreshing(false); }
  }, []);

  useEffect(() => { load(); }, []);

  const totalWork = items.filter(i => i.type === 'work').reduce((s, i) => s + (i.data as any).total_amount, 0);
  const totalPaid = items.filter(i => i.type === 'payment').reduce((s, i) => s + (i.data as any).amount, 0);
  const balance = totalWork - totalPaid;

  const renderItem = ({ item, index }: { item: LedgerItem; index: number }) => {
    const isWork = item.type === 'work';
    const d = item.data as any;
    return (
      <View style={S.row}>
        {/* Timeline dot */}
        <View style={S.timeline}>
          <View style={[S.dot, { backgroundColor: isWork ? '#EF4444' : '#22C55E' }]} />
          {index < items.length - 1 && <View style={S.line} />}
        </View>
        {/* Content */}
        <View style={S.rowCard}>
          <View style={S.rowTop}>
            <View style={S.rowLeft}>
              <Text style={S.rowTitle}>{isWork ? (d.service?.name ?? 'काम') : 'भुगतान'}</Text>
              <Text style={S.rowDate}>{formatDate(item.date)}</Text>
              {isWork && d.quantity ? <Text style={S.rowMeta}>{d.quantity} {d.service?.unit ?? ''} × ₹{d.rate}</Text> : null}
              {!isWork && d.payment_method ? <Text style={S.rowMeta}>{d.payment_method}</Text> : null}
            </View>
            <View style={S.rowRight}>
              <Text style={[S.rowAmt, { color: isWork ? '#EF4444' : '#22C55E' }]}>
                {isWork ? '+' : '-'}{formatCurrency(isWork ? d.total_amount : d.amount)}
              </Text>
              <Text style={[S.rowBal, { color: item.balance > 0 ? '#EF4444' : '#22C55E' }]}>
                Bal: {formatCurrency(Math.abs(item.balance))}
              </Text>
            </View>
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={S.root}>
      {/* Summary */}
      <View style={S.summary}>
        <View style={S.sumItem}>
          <Text style={S.sumLabel}>कुल काम</Text>
          <Text style={[S.sumVal, { color: '#EF4444' }]}>{formatCurrency(totalWork)}</Text>
        </View>
        <View style={S.sumDiv} />
        <View style={S.sumItem}>
          <Text style={S.sumLabel}>कुल भुगतान</Text>
          <Text style={[S.sumVal, { color: '#22C55E' }]}>{formatCurrency(totalPaid)}</Text>
        </View>
        <View style={S.sumDiv} />
        <View style={S.sumItem}>
          <Text style={S.sumLabel}>बकाया</Text>
          <Text style={[S.sumVal, { color: balance > 0 ? '#EF4444' : '#22C55E' }]}>{formatCurrency(Math.abs(balance))}</Text>
        </View>
      </View>

      {loading ? (
        <View style={{ padding: 20 }}>{[1, 2, 3, 4].map(i => <CardSkeleton key={i} />)}</View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(_, i) => String(i)}
          renderItem={renderItem}
          contentContainerStyle={S.list}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} colors={[COLORS.primary]} />}
          ListEmptyComponent={<EmptyState title="कोई हिसाब नहीं" />}
        />
      )}
    </View>
  );
};

const S = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F8FAFC' },
  summary: {
    flexDirection: 'row', backgroundColor: '#fff', margin: 16, borderRadius: 16, padding: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
  },
  sumItem: { flex: 1, alignItems: 'center' },
  sumLabel: { fontSize: 11, color: '#94A3B8', marginBottom: 4 },
  sumVal: { fontSize: 14, fontWeight: '800' },
  sumDiv: { width: 1, backgroundColor: '#F1F5F9' },

  list: { paddingHorizontal: 16, paddingBottom: 40 },
  row: { flexDirection: 'row', marginBottom: 4 },
  timeline: { width: 24, alignItems: 'center', paddingTop: 16 },
  dot: { width: 12, height: 12, borderRadius: 6, zIndex: 1 },
  line: { width: 2, flex: 1, backgroundColor: '#E2E8F0', marginTop: 4 },
  rowCard: {
    flex: 1, backgroundColor: '#fff', borderRadius: 14, padding: 14, marginLeft: 8, marginBottom: 8,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 4, elevation: 1,
  },
  rowTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  rowLeft: { flex: 1 },
  rowTitle: { fontSize: 14, fontWeight: '700', color: '#0F172A' },
  rowDate: { fontSize: 12, color: '#94A3B8', marginTop: 2 },
  rowMeta: { fontSize: 11, color: '#CBD5E1', marginTop: 2 },
  rowRight: { alignItems: 'flex-end' },
  rowAmt: { fontSize: 15, fontWeight: '800' },
  rowBal: { fontSize: 11, marginTop: 4 },
});
