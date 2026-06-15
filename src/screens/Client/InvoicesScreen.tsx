import { useNavigation } from '@react-navigation/native';
import React, { useCallback, useEffect, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { invoicesApi } from '../../api/services';
import { Badge } from '../../components/Badge';
import { EmptyState } from '../../components/EmptyState';
import { CardSkeleton } from '../../components/LoadingSkeleton';
import { Invoice } from '../../types';
import { BORDER_RADIUS, COLORS, SPACING } from '../../utils/constants';
import { formatCurrency, formatDate } from '../../utils/helpers';

export const ClientInvoicesScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);

  const load = useCallback(async (p = 1) => {
    try {
      const res = await invoicesApi.getClientInvoices({ page: p });
      setInvoices(p === 1 ? res.data : prev => [...prev, ...res.data]);
      setLastPage(res.last_page);
      setPage(p);
    } catch { }
    finally { setLoading(false); setRefreshing(false); }
  }, []);

  useEffect(() => { load(); }, []);

  const renderItem = ({ item }: { item: Invoice }) => (
    <TouchableOpacity style={styles.card} onPress={() => navigation.navigate('ClientInvoiceDetail', { invoiceId: item.id })} activeOpacity={0.8}>
      <View style={styles.cardTop}>
        <View>
          <Text style={styles.invoiceNo}>{item.invoice_number}</Text>
          <Text style={styles.period}>{formatDate(item.from_date)} → {formatDate(item.to_date)}</Text>
        </View>
        <Badge status={item.status} />
      </View>
      <View style={styles.cardBottom}>
        <Text style={styles.total}>Total: {formatCurrency(item.total_amount)}</Text>
        {item.due_amount > 0 && <Text style={styles.due}>Due: {formatCurrency(item.due_amount)}</Text>}
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {loading ? (
        <View style={{ padding: SPACING.md }}>{[1, 2, 3].map(i => <CardSkeleton key={i} />)}</View>
      ) : (
        <FlatList
          data={invoices}
          keyExtractor={item => String(item.id)}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(1); }} colors={[COLORS.primary]} />}
          onEndReached={() => { if (page < lastPage) load(page + 1); }}
          onEndReachedThreshold={0.3}
          ListEmptyComponent={<EmptyState title="Koi invoice nahi" />}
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
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 2,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 },
  invoiceNo: { fontSize: 14, fontWeight: 'bold', color: COLORS.primary },
  period: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  cardBottom: { flexDirection: 'row', justifyContent: 'space-between' },
  total: { fontSize: 13, fontWeight: '600', color: COLORS.text },
  due: { fontSize: 13, fontWeight: 'bold', color: COLORS.danger },
});
