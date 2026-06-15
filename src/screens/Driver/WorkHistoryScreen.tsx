import * as ImagePicker from 'expo-image-picker';
import React, { useCallback, useEffect, useState } from 'react';
import { Alert, FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { workEntriesApi } from '../../api/workEntries';
import { EmptyState } from '../../components/EmptyState';
import { CardSkeleton } from '../../components/LoadingSkeleton';
import { WorkEntry } from '../../types';
import { BORDER_RADIUS, COLORS, SPACING } from '../../utils/constants';
import { formatCurrency, formatDate } from '../../utils/helpers';

export const DriverWorkHistoryScreen: React.FC = () => {
  const [entries, setEntries] = useState<WorkEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);

  const load = useCallback(async (p = 1) => {
    try {
      const res = await workEntriesApi.getDriverHistory({ page: p });
      setEntries(p === 1 ? res.data : prev => [...prev, ...res.data]);
      setLastPage(res.last_page);
      setPage(p);
    } catch { }
    finally { setLoading(false); setRefreshing(false); }
  }, []);

  useEffect(() => { load(); }, []);

  const handleUpload = async (entryId: number) => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') { Alert.alert('Permission chahiye', 'Gallery access allow karein'); return; }

    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.8 });
    if (!result.canceled && result.assets[0]) {
      const formData = new FormData();
      formData.append('photo', { uri: result.assets[0].uri, type: 'image/jpeg', name: 'photo.jpg' } as any);
      try {
        await workEntriesApi.uploadPhoto(entryId, formData);
        Alert.alert('Success', 'Photo upload ho gayi!');
      } catch { Alert.alert('Error', 'Upload fail ho gayi'); }
    }
  };

  const renderItem = ({ item }: { item: WorkEntry }) => (
    <View style={styles.card}>
      <View style={styles.cardTop}>
        <View style={styles.info}>
          <Text style={styles.clientName}>{item.client?.name ?? '—'}</Text>
          <Text style={styles.service}>{item.service?.name ?? '—'}</Text>
          <Text style={styles.meta}>{formatDate(item.work_date)} · {item.quantity} {item.service?.unit ?? ''}</Text>
          {item.tractor && <Text style={styles.meta}>🚜 {item.tractor.name}</Text>}
        </View>
        <Text style={styles.amount}>{formatCurrency(item.total_amount)}</Text>
      </View>
      <TouchableOpacity style={styles.uploadBtn} onPress={() => handleUpload(item.id)}>
        <Text style={styles.uploadBtnText}>📷 Photo Upload</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      {loading ? (
        <View style={{ padding: SPACING.md }}>{[1, 2, 3].map(i => <CardSkeleton key={i} />)}</View>
      ) : (
        <FlatList
          data={entries}
          keyExtractor={item => String(item.id)}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(1); }} colors={[COLORS.primary]} />}
          onEndReached={() => { if (page < lastPage) load(page + 1); }}
          onEndReachedThreshold={0.3}
          ListEmptyComponent={<EmptyState title="Koi kaam nahi mila" />}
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
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  info: { flex: 1 },
  clientName: { fontSize: 14, fontWeight: '600', color: COLORS.text },
  service: { fontSize: 13, color: COLORS.textSecondary, marginTop: 2 },
  meta: { fontSize: 11, color: COLORS.textLight, marginTop: 2 },
  amount: { fontSize: 15, fontWeight: 'bold', color: COLORS.success },
  uploadBtn: { backgroundColor: COLORS.infoLight, paddingVertical: 8, borderRadius: BORDER_RADIUS.sm, alignItems: 'center' },
  uploadBtnText: { fontSize: 13, color: COLORS.info, fontWeight: '500' },
});
