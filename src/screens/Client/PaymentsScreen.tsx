import React, { useCallback, useEffect, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { paymentsApi } from '../../api/payments';
import { EmptyState } from '../../components/EmptyState';
import { CardSkeleton } from '../../components/LoadingSkeleton';
import { Payment } from '../../types';
import { BORDER_RADIUS, COLORS, SPACING } from '../../utils/constants';
import { formatCurrency, formatDate } from '../../utils/helpers';

export const ClientPaymentsScreen: React.FC = () => {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);

  const load = useCallback(async (p = 1) => {
    try {
      const res = await paymentsApi.getClientPayments({ page: p });
      setPayments(p === 1 ? res.data : prev => [...prev, ...res.data]);
      setLastPage(res.last_page);
      setPage(p);
    } catch { }
    finally { setLoading(false); setRefreshing(false); }
  }, []);

  useEffect(() => { load(); }, []);

  const renderItem = ({ item }: { item: Payment }) => (
    <View style={styles.card}>
      <View style={styles.left}>
        <Text style={styles.method}>{item.payment_method === 'cash' ? '💵' : item.payment_method === 'online' ? '📱' : '🏦'} {item.payment_method}</Text>
        <Text style={styles.date}>{formatDate(item.payment_date)}</Text>
        {item.reference_no && <Text style={styles.ref}>Ref: {item.reference_no}</Text>}
      </View>
      <Text style={styles.amount}>{formatCurrency(item.amount)}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {loading ? (
        <View style={{ padding: SPACING.md }}>{[1, 2, 3].map(i => <CardSkeleton key={i} />)}</View>
      ) : (
        <FlatList
          data={payments}
          keyExtractor={item => String(item.id)}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(1); }} colors={[COLORS.primary]} />}
          onEndReached={() => { if (page < lastPage) load(page + 1); }}
          onEndReachedThreshold={0.3}
          ListEmptyComponent={<EmptyState title="Koi payment nahi" />}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  list: { padding: SPACING.md, paddingBottom: 40 },
  card: {
    backgroundColor: COLORS.white, borderRadius: BORDER_RADIUS.md, padding: SPACING.md, marginBottom: SPACING.sm,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 2,
  },
  left: {},
  method: { fontSize: 14, fontWeight: '600', color: COLORS.text, textTransform: 'capitalize' },
  date: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  ref: { fontSize: 11, color: COLORS.textLight, marginTop: 1 },
  amount: { fontSize: 16, fontWeight: 'bold', color: COLORS.success },
});
