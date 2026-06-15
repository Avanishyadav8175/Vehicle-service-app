import { useNavigation } from '@react-navigation/native';
import React, { useCallback, useEffect, useState } from 'react';
import { Alert, FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { vehiclesApi } from '../../api/services';
import { EmptyState } from '../../components/EmptyState';
import { CardSkeleton } from '../../components/LoadingSkeleton';
import { Vehicle } from '../../types';
import { BORDER_RADIUS, COLORS, SPACING } from '../../utils/constants';

export const VehiclesScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try { const res = await vehiclesApi.getAll(); setVehicles(res); }
    catch { } finally { setLoading(false); setRefreshing(false); }
  }, []);

  useEffect(() => { load(); }, []);

  const handleDelete = (id: number) => {
    Alert.alert('Delete', 'Vehicle delete karein?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => { await vehiclesApi.delete(id); load(); } },
    ]);
  };

  const typeEmoji = (type: string) => {
    const map: Record<string, string> = { Tractor: '🚜', JCB: '🏗️', Truck: '🚛', Tipper: '🚚', Crane: '🏗️', Excavator: '⛏️', Loader: '🚜' };
    return map[type] ?? '🚗';
  };

  const renderItem = ({ item }: { item: Vehicle }) => (
    <View style={styles.card}>
      <View style={styles.iconBox}><Text style={styles.icon}>{typeEmoji(item.vehicle_type)}</Text></View>
      <View style={styles.info}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.sub}>{item.vehicle_type} {item.number_plate ? `· ${item.number_plate}` : ''}</Text>
        {item.model && <Text style={styles.model}>{item.model}</Text>}
        {!item.is_active && <Text style={styles.inactive}>Inactive</Text>}
      </View>
      <View style={styles.actions}>
        <TouchableOpacity onPress={() => navigation.navigate('AddVehicle', { vehicle: item })} style={styles.actionBtn}><Text>✏️</Text></TouchableOpacity>
        <TouchableOpacity onPress={() => handleDelete(item.id)} style={styles.actionBtn}><Text>🗑️</Text></TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {loading ? (
        <View style={{ padding: SPACING.md }}>{[1, 2, 3].map(i => <CardSkeleton key={i} />)}</View>
      ) : (
        <FlatList
          data={vehicles}
          keyExtractor={item => String(item.id)}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} colors={[COLORS.primary]} />}
          ListEmptyComponent={<EmptyState title="Koi vehicle nahi" actionLabel="Vehicle Add Karein" onAction={() => navigation.navigate('AddVehicle', {})} />}
        />
      )}
      <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('AddVehicle', {})} activeOpacity={0.8}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  list: { padding: SPACING.md, paddingBottom: 80 },
  card: {
    backgroundColor: COLORS.white, borderRadius: BORDER_RADIUS.md, padding: SPACING.md,
    marginBottom: SPACING.sm, flexDirection: 'row', alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 2,
  },
  iconBox: { width: 42, height: 42, borderRadius: 10, backgroundColor: COLORS.primaryLight, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  icon: { fontSize: 22 },
  info: { flex: 1 },
  name: { fontSize: 14, fontWeight: '600', color: COLORS.text },
  sub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  model: { fontSize: 11, color: COLORS.textLight, marginTop: 1 },
  inactive: { fontSize: 11, color: COLORS.danger, marginTop: 1, fontWeight: '700' },
  actions: { flexDirection: 'row', gap: 4 },
  actionBtn: { padding: 6 },
  fab: {
    position: 'absolute', bottom: 24, right: 24, width: 56, height: 56,
    borderRadius: 28, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center',
    shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 8, elevation: 6,
  },
  fabText: { color: COLORS.white, fontSize: 28, fontWeight: '300', lineHeight: 32 },
});
