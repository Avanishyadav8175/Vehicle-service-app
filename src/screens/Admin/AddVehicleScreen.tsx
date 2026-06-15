import { useNavigation, useRoute } from '@react-navigation/native';
import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { vehiclesApi } from '../../api/services';
import { AppButton } from '../../components/AppButton';
import { AppInput } from '../../components/AppInput';
import { Vehicle } from '../../types';
import { BORDER_RADIUS, COLORS } from '../../utils/constants';

const VEHICLE_TYPES = [
  { label: '🚜 Tractor', value: 'Tractor' },
  { label: '🏗️ JCB', value: 'JCB' },
  { label: '🚛 Truck', value: 'Truck' },
  { label: '🚚 Tipper', value: 'Tipper' },
  { label: '🏗️ Crane', value: 'Crane' },
  { label: '⛏️ Excavator', value: 'Excavator' },
  { label: '🚜 Loader', value: 'Loader' },
  { label: '🚗 Other', value: 'Other' },
];

export const AddVehicleScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const existing: Vehicle | undefined = route.params?.vehicle;

  const [name, setName] = useState(existing?.name ?? '');
  const [type, setType] = useState(existing?.vehicle_type ?? 'Tractor');
  const [plate, setPlate] = useState(existing?.number_plate ?? '');
  const [model, setModel] = useState(existing?.model ?? '');
  const [isActive, setIsActive] = useState(existing?.is_active ?? true);
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!name.trim()) { Alert.alert('Error', 'Vehicle naam zaroori hai'); return; }
    setLoading(true);
    try {
      const data = { name, vehicle_type: type, number_plate: plate || undefined, model: model || undefined, is_active: isActive };
      if (existing) {
        await vehiclesApi.update(existing.id, data);
      } else {
        await vehiclesApi.create(data);
      }
      Alert.alert('✅', existing ? 'Vehicle update ho gaya!' : 'Vehicle add ho gaya!');
      navigation.goBack();
    } catch (err: any) {
      const msg = err?.response?.data?.message
        ?? (err?.response?.data?.errors ? JSON.stringify(err.response.data.errors) : null)
        ?? `Error ${err?.response?.status ?? ''}: Kuch galat hua`;
      Alert.alert('Error', msg);
    } finally { setLoading(false); }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: '#F8FAFC' }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={S.content} keyboardShouldPersistTaps="handled">
        <View style={S.card}>
          <AppInput label="Vehicle Name *" value={name} onChangeText={setName} placeholder="e.g. Mahindra 575" />

          <View style={S.typeWrap}>
            <Text style={S.typeLabel}>Vehicle Type *</Text>
            <View style={S.typeGrid}>
              {VEHICLE_TYPES.map(t => (
                <TouchableOpacity
                  key={t.value}
                  style={[S.typeChip, type === t.value && S.typeChipActive]}
                  onPress={() => setType(t.value)}
                  activeOpacity={0.75}
                >
                  <Text style={[S.typeChipT, type === t.value && S.typeChipTActive]}>{t.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <AppInput label="Number Plate" value={plate} onChangeText={setPlate} placeholder="UP32AB1234" autoCapitalize="characters" />
          <AppInput label="Model / Year" value={model} onChangeText={setModel} placeholder="e.g. 2022" />
          <TouchableOpacity style={[S.statusChip, isActive ? S.statusOn : S.statusOff]} onPress={() => setIsActive(v => !v)}>
            <Text style={[S.statusText, { color: isActive ? '#16A34A' : '#EF4444' }]}>
              {isActive ? 'Active' : 'Inactive'}
            </Text>
          </TouchableOpacity>
        </View>

        <AppButton title={existing ? 'Update Vehicle' : 'Vehicle Add Karein'} onPress={handleSave} loading={loading} />
        <AppButton title="Cancel" onPress={() => navigation.goBack()} variant="outline" style={{ marginTop: 12 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const S = StyleSheet.create({
  content: { padding: 20, paddingBottom: 40 },
  card: {
    backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
  },
  typeWrap: { marginBottom: 16 },
  typeLabel: { fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 8 },
  typeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  typeChip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: BORDER_RADIUS.full, backgroundColor: '#F8FAFC', borderWidth: 1.5, borderColor: '#E2E8F0' },
  typeChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  typeChipT: { fontSize: 12, fontWeight: '600', color: '#374151' },
  typeChipTActive: { color: '#fff' },
  statusChip: { borderRadius: 12, paddingVertical: 12, alignItems: 'center', borderWidth: 1.5 },
  statusOn: { backgroundColor: '#F0FDF4', borderColor: '#BBF7D0' },
  statusOff: { backgroundColor: '#FEF2F2', borderColor: '#FECACA' },
  statusText: { fontSize: 13, fontWeight: '700' },
});
