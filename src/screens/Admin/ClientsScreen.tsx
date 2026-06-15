import { useNavigation } from '@react-navigation/native';
import React, { useCallback, useEffect, useState } from 'react';
import {
  FlatList, RefreshControl, StyleSheet, Text,
  TextInput, TouchableOpacity, View,
} from 'react-native';
import { clientsApi } from '../../api/clients';
import { EmptyState } from '../../components/EmptyState';
import { CardSkeleton } from '../../components/LoadingSkeleton';
import { Client } from '../../types';
import { COLORS } from '../../utils/constants';
import { formatCurrency } from '../../utils/helpers';

export const ClientsScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const [clients, setClients] = useState<Client[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);

  const load = useCallback(async (q = search, p = 1) => {
    try {
      const res = await clientsApi.getAll({ search: q, page: p });
      setClients(p === 1 ? res.data : prev => [...prev, ...res.data]);
      setLastPage(res.last_page);
      setPage(p);
    } catch { }
    finally { setLoading(false); setRefreshing(false); }
  }, []);

  useEffect(() => { load(); }, []);

  const handleSearch = (text: string) => {
    setSearch(text);
    setTimeout(() => load(text, 1), 400);
  };

  const renderItem = ({ item }: { item: Client }) => {
    const due = item.balance_due ?? 0;
    return (
      <TouchableOpacity
        style={S.card}
        onPress={() => navigation.navigate('ClientDetail', { clientId: item.id })}
        activeOpacity={0.75}
      >
        <View style={S.cardLeft}>
          <View style={S.ava}>
            <Text style={S.avaT}>{item.name[0].toUpperCase()}</Text>
          </View>
          <View style={S.info}>
            <Text style={S.name}>{item.name}</Text>
            <Text style={S.sub}>{item.mobile}{item.village ? ` · ${item.village}` : ''}</Text>
          </View>
        </View>
        <View style={S.cardRight}>
          {due > 0 && (
            <View style={S.dueBadge}>
              <Text style={S.dueText}>{formatCurrency(due)}</Text>
              <Text style={S.dueLabel}>बकाया</Text>
            </View>
          )}
          <Text style={S.arrow}>›</Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={S.root}>
      {/* Search Bar */}
      <View style={S.searchWrap}>
        <View style={S.searchBox}>
          <Text style={S.searchIcon}>🔍</Text>
          <TextInput
            style={S.searchInput}
            placeholder="नाम, मोबाइल या गांव खोजें..."
            placeholderTextColor="#94A3B8"
            value={search}
            onChangeText={handleSearch}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => { setSearch(''); load('', 1); }}>
              <Text style={{ fontSize: 16, color: '#94A3B8' }}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {loading ? (
        <View style={{ padding: 20 }}>{[1, 2, 3].map(i => <CardSkeleton key={i} />)}</View>
      ) : (
        <FlatList
          data={clients}
          keyExtractor={item => String(item.id)}
          renderItem={renderItem}
          contentContainerStyle={S.list}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(search, 1); }} colors={[COLORS.primary]} />}
          onEndReached={() => { if (page < lastPage) load(search, page + 1); }}
          onEndReachedThreshold={0.3}
          ListEmptyComponent={
            <EmptyState title="कोई ग्राहक नहीं" subtitle="पहला ग्राहक जोड़ें" actionLabel="ग्राहक जोड़ें" onAction={() => navigation.navigate('AddClient', {})} />
          }
        />
      )}

      {/* FAB */}
      <TouchableOpacity style={S.fab} onPress={() => navigation.navigate('AddClient', {})} activeOpacity={0.85}>
        <Text style={S.fabT}>+</Text>
      </TouchableOpacity>
    </View>
  );
};

const S = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F8FAFC' },
  searchWrap: { padding: 16, paddingBottom: 8 },
  searchBox: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#fff', borderRadius: 14, paddingHorizontal: 14,
    borderWidth: 1.5, borderColor: '#E2E8F0',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
  },
  searchIcon: { fontSize: 16, marginRight: 8 },
  searchInput: { flex: 1, paddingVertical: 12, fontSize: 14, color: '#0F172A' },

  list: { paddingHorizontal: 16, paddingBottom: 100 },
  card: {
    backgroundColor: '#fff', borderRadius: 16, padding: 14, marginBottom: 10,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
  },
  cardLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  ava: { width: 46, height: 46, borderRadius: 14, backgroundColor: '#FFF7ED', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  avaT: { color: '#F97316', fontWeight: '800', fontSize: 18 },
  info: { flex: 1 },
  name: { fontSize: 15, fontWeight: '700', color: '#0F172A' },
  sub: { fontSize: 12, color: '#94A3B8', marginTop: 3 },
  cardRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dueBadge: { backgroundColor: '#FEF2F2', borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4, alignItems: 'center' },
  dueText: { fontSize: 13, fontWeight: '700', color: '#EF4444' },
  dueLabel: { fontSize: 9, color: '#EF4444', marginTop: 1 },
  arrow: { fontSize: 22, color: '#CBD5E1' },

  fab: {
    position: 'absolute', bottom: 24, right: 20,
    width: 58, height: 58, borderRadius: 29,
    backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center',
    shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.4, shadowRadius: 12, elevation: 8,
  },
  fabT: { color: '#fff', fontSize: 30, fontWeight: '300', lineHeight: 34 },
});
