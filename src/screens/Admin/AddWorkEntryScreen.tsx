import { useNavigation, useRoute } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import {
  Alert, KeyboardAvoidingView, Platform, ScrollView,
  StyleSheet, Text, TouchableOpacity, View,
} from 'react-native';
import { clientsApi } from '../../api/clients';
import { driversApi, servicesApi, vehiclesApi } from '../../api/services';
import { workEntriesApi } from '../../api/workEntries';
import { AppButton } from '../../components/AppButton';
import { AppInput } from '../../components/AppInput';
import { Client, Driver, Service, Vehicle } from '../../types';
import { BORDER_RADIUS, COLORS } from '../../utils/constants';
import { today } from '../../utils/helpers';

export const AddWorkEntryScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const existing: any = route.params?.workEntry;

  const [clients, setClients] = useState<Client[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);

  const [clientId, setClientId] = useState<number | null>(existing?.client_id ?? route.params?.clientId ?? null);
  const [serviceId, setServiceId] = useState<number | null>(existing?.service_id ?? null);
  const [driverId, setDriverId] = useState<number | null>(existing?.driver_id ?? null);
  const [vehicleId, setVehicleId] = useState<number | null>(existing?.tractor_id ?? null);
  const [workDate, setWorkDate] = useState(existing?.work_date ?? today());
  const [quantity, setQuantity] = useState(existing?.quantity ? String(existing.quantity) : '');
  const [rate, setRate] = useState(existing?.rate ? String(existing.rate) : '');
  const [notes, setNotes] = useState(existing?.notes ?? '');
  const [location, setLocation] = useState(existing?.location ?? '');
  const [village, setVillage] = useState(existing?.village ?? '');
  const [loading, setLoading] = useState(false);
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      clientsApi.getAll({ page: 1 }),
      servicesApi.getAll({ active_only: true }),
      driversApi.getAll({ active_only: true }),
      vehiclesApi.getAll({ active_only: true }),
    ]).then(([c, s, d, v]) => {
      setClients(c.data);
      setServices(s);
      setDrivers(d);
      setVehicles(v);
    }).catch(e => console.log('Load error:', e))
      .finally(() => setDataLoading(false));
  }, []);

  const onServiceSelect = async (id: number) => {
    setServiceId(id);
    try {
      const res = await workEntriesApi.getServiceRate(id);
      setRate(String(res.rate));
    } catch { }
  };

  const total = (parseFloat(quantity) || 0) * (parseFloat(rate) || 0);

  const handleSave = async () => {
    if (!clientId) { Alert.alert('Error', 'Client select karein'); return; }
    if (!serviceId) { Alert.alert('Error', 'Service select karein'); return; }
    if (!quantity || parseFloat(quantity) <= 0) { Alert.alert('Error', 'Quantity daalna zaroori hai'); return; }
    if (!rate || parseFloat(rate) <= 0) { Alert.alert('Error', 'Rate daalna zaroori hai'); return; }

    setLoading(true);
    try {
      const payload = {
        client_id: clientId,
        service_id: serviceId,
        work_date: workDate,
        quantity: parseFloat(quantity),
        rate: parseFloat(rate),
        notes,
        location,
        village,
        driver_id: driverId,
        tractor_id: vehicleId,
      } as any;

      if (existing) {
        await workEntriesApi.update(existing.id, payload);
      } else {
        await workEntriesApi.create(payload);
      }
      Alert.alert('✅', existing ? 'Work entry update ho gayi!' : 'Work entry add ho gayi!');
      navigation.goBack();
    } catch (err: any) {
      const msg = err?.response?.data?.message ?? err?.response?.data?.errors
        ? JSON.stringify(err?.response?.data?.errors)
        : 'Kuch galat hua';
      Alert.alert('Error', msg);
    } finally { setLoading(false); }
  };

  const HScroll = ({ label, items, selected, onSelect }: {
    label: string;
    items: { id: number; name: string; sub?: string }[];
    selected: number | null;
    onSelect: (id: number) => void;
  }) => (
    <View style={S.pickerWrap}>
      <Text style={S.pickerLabel}>{label}</Text>
      {dataLoading ? (
        <Text style={S.loadingText}>Loading...</Text>
      ) : items.length === 0 ? (
        <Text style={S.emptyText}>कोई {label} नहीं मिला</Text>
      ) : (
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {items.map(item => (
            <TouchableOpacity
              key={item.id}
              style={[S.chip, selected === item.id && S.chipActive]}
              onPress={() => onSelect(item.id)}
              activeOpacity={0.75}
            >
              <Text style={[S.chipT, selected === item.id && S.chipTActive]}>{item.name}</Text>
              {item.sub && <Text style={[S.chipSub, selected === item.id && { color: 'rgba(255,255,255,0.8)' }]}>{item.sub}</Text>}
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}
    </View>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: '#F8FAFC' }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={S.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

        <HScroll
          label="Client *"
          items={clients.map(c => ({ id: c.id, name: c.name, sub: c.village ?? c.mobile }))}
          selected={clientId}
          onSelect={setClientId}
        />

        <HScroll
          label="Service *"
          items={services.map(s => ({ id: s.id, name: s.name, sub: `₹${s.rate_per_unit}/${s.unit}` }))}
          selected={serviceId}
          onSelect={onServiceSelect}
        />

        <View style={S.row}>
          <View style={{ flex: 1 }}>
            <AppInput label="Quantity *" value={quantity} onChangeText={setQuantity} keyboardType="decimal-pad" placeholder="e.g. 5" />
          </View>
          <View style={{ width: 12 }} />
          <View style={{ flex: 1 }}>
            <AppInput label="Rate *" value={rate} onChangeText={setRate} keyboardType="decimal-pad" placeholder="e.g. 500" />
          </View>
        </View>

        {total > 0 && (
          <View style={S.totalBox}>
            <Text style={S.totalLabel}>कुल राशि</Text>
            <Text style={S.totalVal}>₹{total.toLocaleString('en-IN')}</Text>
          </View>
        )}

        <AppInput label="Work Date *" value={workDate} onChangeText={setWorkDate} placeholder="YYYY-MM-DD" />
        <AppInput label="Village" value={village} onChangeText={setVillage} placeholder="Optional" />
        <AppInput label="Location" value={location} onChangeText={setLocation} placeholder="Optional" />
        <AppInput label="Notes" value={notes} onChangeText={setNotes} multiline numberOfLines={3} placeholder="Optional" />

        {drivers.length > 0 && (
          <HScroll
            label="Driver (Optional)"
            items={[{ id: 0, name: 'None' }, ...drivers.map(d => ({ id: d.id, name: d.name }))]}
            selected={driverId ?? 0}
            onSelect={id => setDriverId(id === 0 ? null : id)}
          />
        )}

        {vehicles.length > 0 && (
          <HScroll
            label="Vehicle (Optional)"
            items={[{ id: 0, name: 'None' }, ...vehicles.map(v => ({ id: v.id, name: v.name, sub: v.vehicle_type }))]}
            selected={vehicleId ?? 0}
            onSelect={id => setVehicleId(id === 0 ? null : id)}
          />
        )}

        <AppButton title={existing ? 'काम अपडेट करें' : 'काम जोड़ें'} onPress={handleSave} loading={loading} />
        <AppButton title="Cancel" onPress={() => navigation.goBack()} variant="outline" style={{ marginTop: 12 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const S = StyleSheet.create({
  content: { padding: 20, paddingBottom: 40 },
  row: { flexDirection: 'row' },
  pickerWrap: { marginBottom: 16 },
  pickerLabel: { fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 8 },
  loadingText: { fontSize: 13, color: '#94A3B8' },
  emptyText: { fontSize: 13, color: '#EF4444' },
  chip: {
    paddingHorizontal: 14, paddingVertical: 10, borderRadius: BORDER_RADIUS.full,
    backgroundColor: '#fff', borderWidth: 1.5, borderColor: '#E2E8F0', marginRight: 8,
    alignItems: 'center',
  },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipT: { fontSize: 13, fontWeight: '600', color: '#374151' },
  chipTActive: { color: '#fff' },
  chipSub: { fontSize: 10, color: '#94A3B8', marginTop: 2 },
  totalBox: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: '#F0FDF4', borderRadius: 14, padding: 16, marginBottom: 16,
    borderWidth: 1.5, borderColor: '#BBF7D0',
  },
  totalLabel: { fontSize: 14, fontWeight: '600', color: '#16A34A' },
  totalVal: { fontSize: 22, fontWeight: '800', color: '#16A34A' },
});
