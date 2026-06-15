import { useNavigation } from '@react-navigation/native';
import React, { useCallback, useEffect, useState } from 'react';
import { Alert, FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { paymentsApi } from '../../api/payments';
import { EmptyState } from '../../components/EmptyState';
import { CardSkeleton } from '../../components/LoadingSkeleton';
import { Payment } from '../../types';
import { BORDER_RADIUS, COLORS, SPACING } from '../../utils/constants';
import { formatCurrency, formatDate } from '../../utils/helpers';

export const PaymentsScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);

  const load = useCallback(async (p = 1) => {
    try {
      const res = await paymentsApi.getAll({ page: p });
      setPayments(p === 1 ? res.data : prev => [...prev, ...res.data]);
      setLastPage(res.last_page);
      setPage(p);
    } catch { }
    finally { setLoading(false); setRefreshing(false); }
  }, []);

  useEffect(() => { load(); }, []);

  const handleDelete = (id: number) => {
    Alert.alert('Delete', 'Is payment ko delete karein?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive', onPress: async () => {
          await paymentsApi.delete(id);
          load(1);
        }
      },
    ]);
  };

  const methodColor = (m: string) => {
    if (m === 'cash') return { bg: '#DCFCE7', text: '#16A34A' };
    if (m === 'online') return { bg: '#DBEAFE', text: '#2563EB' };
    return { bg: '#F3E8FF', text: '#7C3AED' };
  };

  const renderItem = ({ item }: { item: Payment }) => {
    const mc = methodColor(item.payment_method);
    return (
      <View style={styles.card}>
        <View style={styles.cardTop}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{(item.client?.name ?? '?')[0].toUpperCase()}</Text>
          </View>
          <View style={styles.info}>
            <Text style={styles.clientName}>{item.client?.name ?? '—'}</Text>
            <Text style={styles.date}>{formatDate(item.payment_date)}</Text>
          </View>
          <Text style={styles.amount}>{formatCurrency(item.amount)}</Text>
        </View>
        <View style={styles.cardBottom}>
          <View style={[styles.badge, { backgroundColor: mc.bg }]}>
            <Text style={[styles.badgeText, { color: mc.text }]}>{item.payment_method}</Text>
          </View>
          {item.reference_no && <Text style={styles.ref}>Ref: {item.reference_no}</Text>}
          <View style={styles.actions}>
            <TouchableOpacity onPress={() => navigation.navigate('AddPayment', { payment: item })} style={styles.editBtn}>
              <Text style={styles.editBtnText}>✏️</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => handleDelete(item.id)} style={styles.delBtn}>
              <Text style={styles.delBtnText}>🗑️</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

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
          ListEmptyComponent={<EmptyState title="Koi payment nahi" actionLabel="Payment Add Karein" onAction={() => navigation.navigate('AddPayment', {})} />}
        />
      )}
      <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('AddPayment', {})} activeOpacity={0.8}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  list: { padding: SPACING.md, paddingBottom: 80 },
  card: {
    backgroundColor: COLORS.white, borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md, marginBottom: SPACING.sm,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 2,
  },
  cardTop: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  avatar: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#DCFCE7', alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  avatarText: { color: '#16A34A', fontWeight: 'bold', fontSize: 14 },
  info: { flex: 1 },
  clientName: { fontSize: 14, fontWeight: '600', color: COLORS.text },
  date: { fontSize: 11, color: COLORS.textSecondary, marginTop: 1 },
  amount: { fontSize: 16, fontWeight: 'bold', color: '#16A34A' },
  cardBottom: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  badgeText: { fontSize: 11, fontWeight: '600', textTransform: 'capitalize' },
  ref: { fontSize: 11, color: COLORS.textSecondary, flex: 1 },
  actions: { flexDirection: 'row', gap: 4, marginLeft: 'auto' },
  editBtn: { padding: 4 },
  editBtnText: { fontSize: 14 },
  delBtn: { padding: 4 },
  delBtnText: { fontSize: 14 },
  fab: {
    position: 'absolute', bottom: 24, right: 24, width: 56, height: 56,
    borderRadius: 28, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center',
    shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 8, elevation: 6,
  },
  fabText: { color: COLORS.white, fontSize: 28, fontWeight: '300', lineHeight: 32 },
});
