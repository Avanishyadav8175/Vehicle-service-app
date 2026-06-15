import { useNavigation } from '@react-navigation/native';
import React, { useCallback, useEffect, useState } from 'react';
import { Alert, FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { workEntriesApi } from '../../api/workEntries';
import { EmptyState } from '../../components/EmptyState';
import { CardSkeleton } from '../../components/LoadingSkeleton';
import { WorkEntry } from '../../types';
import { COLORS } from '../../utils/constants';
import { formatCurrency, formatDate } from '../../utils/helpers';

export const WorkEntriesScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const [entries, setEntries] = useState<WorkEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);

  const load = useCallback(async (p = 1) => {
    try {
      const res = await workEntriesApi.getAll({ page: p });
      setEntries(p === 1 ? res.data : prev => [...prev, ...res.data]);
      setLastPage(res.last_page);
      setPage(p);
    } catch { }
    finally { setLoading(false); setRefreshing(false); }
  }, []);

  useEffect(() => { load(); }, []);

  const handleDelete = (id: number) => {
    Alert.alert('Delete', 'Is work entry ko delete karein?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => { await workEntriesApi.delete(id); load(1); } },
    ]);
  };

  const renderItem = ({ item }: { item: WorkEntry }) => (
    <View style={S.card}>
      <View style={S.cardTop}>
        <View style={S.ava}>
          <Text style={S.avaT}>{(item.client?.name ?? '?')[0].toUpperCase()}</Text>
        </View>
        <View style={S.info}>
          <Text style={S.clientName}>{item.client?.name ?? '—'}</Text>
          <Text style={S.service}>{item.service?.name ?? '—'}</Text>
        </View>
        <Text style={S.amount}>{formatCurrency(item.total_amount)}</Text>
      </View>
      <View style={S.tags}>
        <View style={S.tag}><Text style={S.tagT}>📅 {formatDate(item.work_date)}</Text></View>
        <View style={S.tag}><Text style={S.tagT}>📦 {item.quantity} {item.service?.unit ?? ''}</Text></View>
        <View style={S.tag}><Text style={S.tagT}>₹{item.rate}/{item.service?.unit ?? ''}</Text></View>
        {item.tractor && <View style={S.tag}><Text style={S.tagT}>🚜 {item.tractor.name}</Text></View>}
        {item.driver && <View style={S.tag}><Text style={S.tagT}>🧑‍✈️ {item.driver.name}</Text></View>}
      </View>
      {item.location ? <Text style={S.notes}>📍 {item.location}</Text> : null}
      {item.notes ? <Text style={S.notes}>{item.notes}</Text> : null}
      <View style={S.actions}>
        <TouchableOpacity style={S.editBtn} onPress={() => navigation.navigate('AddWorkEntry', { workEntry: item })}>
          <Text style={S.editBtnT}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity style={S.deleteBtn} onPress={() => handleDelete(item.id)}>
          <Text style={S.deleteBtnT}>Delete</Text>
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
          data={entries}
          keyExtractor={item => String(item.id)}
          renderItem={renderItem}
          contentContainerStyle={S.list}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(1); }} colors={[COLORS.primary]} />}
          onEndReached={() => { if (page < lastPage) load(page + 1); }}
          onEndReachedThreshold={0.3}
          ListEmptyComponent={<EmptyState title="कोई काम नहीं" actionLabel="काम जोड़ें" onAction={() => navigation.navigate('AddWorkEntry', {})} />}
        />
      )}
      <TouchableOpacity style={S.fab} onPress={() => navigation.navigate('AddWorkEntry', {})} activeOpacity={0.85}>
        <Text style={S.fabT}>+</Text>
      </TouchableOpacity>
    </View>
  );
};

const S = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F8FAFC' },
  list: { padding: 16, paddingBottom: 100 },
  card: {
    backgroundColor: '#fff', borderRadius: 16, padding: 14, marginBottom: 10,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
  },
  cardTop: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  ava: { width: 42, height: 42, borderRadius: 12, backgroundColor: '#FFF7ED', alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  avaT: { color: '#F97316', fontWeight: '800', fontSize: 16 },
  info: { flex: 1 },
  clientName: { fontSize: 14, fontWeight: '700', color: '#0F172A' },
  service: { fontSize: 12, color: '#64748B', marginTop: 2 },
  amount: { fontSize: 16, fontWeight: '800', color: '#22C55E' },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tag: { backgroundColor: '#F1F5F9', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
  tagT: { fontSize: 11, color: '#475569', fontWeight: '500' },
  notes: { fontSize: 12, color: '#94A3B8', marginTop: 8, fontStyle: 'italic' },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8, marginTop: 10 },
  editBtn: { backgroundColor: '#EFF6FF', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 7 },
  editBtnT: { color: '#2563EB', fontSize: 12, fontWeight: '700' },
  deleteBtn: { backgroundColor: '#FEF2F2', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 7 },
  deleteBtnT: { color: '#EF4444', fontSize: 12, fontWeight: '700' },
  fab: {
    position: 'absolute', bottom: 24, right: 20, width: 58, height: 58, borderRadius: 29,
    backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center',
    shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.4, shadowRadius: 12, elevation: 8,
  },
  fabT: { color: '#fff', fontSize: 30, fontWeight: '300', lineHeight: 34 },
});
