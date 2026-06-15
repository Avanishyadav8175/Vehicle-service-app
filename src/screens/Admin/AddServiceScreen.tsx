import { useNavigation, useRoute } from '@react-navigation/native';
import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { servicesApi } from '../../api/services';
import { AppButton } from '../../components/AppButton';
import { AppInput } from '../../components/AppInput';
import { Service } from '../../types';
import { BORDER_RADIUS, COLORS } from '../../utils/constants';

const UNITS = ['bigha', 'trip', 'hour', 'km', 'acre', 'day', 'घंटा', 'बीघा'];

export const AddServiceScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const existing: Service | undefined = route.params?.service;

  const [name, setName] = useState(existing?.name ?? '');
  const [unit, setUnit] = useState(existing?.unit ?? '');
  const [rate, setRate] = useState(existing?.rate_per_unit ? String(existing.rate_per_unit) : '');
  const [description, setDescription] = useState(existing?.description ?? '');
  const [isActive, setIsActive] = useState(existing?.is_active ?? true);
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!name.trim()) { Alert.alert('Error', 'Service naam zaroori hai'); return; }
    if (!unit.trim()) { Alert.alert('Error', 'Unit zaroori hai (e.g. bigha, trip)'); return; }
    if (!rate || parseFloat(rate) <= 0) { Alert.alert('Error', 'Rate zaroori hai'); return; }

    setLoading(true);
    try {
      if (existing) {
        await servicesApi.update(existing.id, { name, unit, rate_per_unit: parseFloat(rate), description, is_active: isActive });
      } else {
        await servicesApi.create({ name, unit, rate_per_unit: parseFloat(rate), description, is_active: isActive });
      }
      Alert.alert('✅', existing ? 'Service update ho gayi!' : 'Service add ho gayi!');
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
          <AppInput label="Service Name *" value={name} onChangeText={setName} placeholder="e.g. Jutai (Ploughing)" />

          {/* Unit Quick Select */}
          <View style={S.unitWrap}>
            <Text style={S.unitLabel}>Unit *</Text>
            <View style={S.unitGrid}>
              {UNITS.map(u => (
                <TouchableOpacity
                  key={u}
                  style={[S.unitChip, unit === u && S.unitChipActive]}
                  onPress={() => setUnit(u)}
                  activeOpacity={0.75}
                >
                  <Text style={[S.unitChipT, unit === u && S.unitChipTActive]}>{u}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <AppInput
              label=""
              value={unit}
              onChangeText={setUnit}
              placeholder="Ya custom unit type karein..."
              style={{ marginTop: 8, marginBottom: 0 }}
            />
          </View>

          <AppInput label="Rate per Unit (₹) *" value={rate} onChangeText={setRate} keyboardType="decimal-pad" placeholder="e.g. 500" />
          <AppInput label="Description" value={description} onChangeText={setDescription} multiline numberOfLines={3} placeholder="Optional" />
          <TouchableOpacity style={[S.statusChip, isActive ? S.statusOn : S.statusOff]} onPress={() => setIsActive(v => !v)}>
            <Text style={[S.statusText, { color: isActive ? '#16A34A' : '#EF4444' }]}>{isActive ? 'Active' : 'Inactive'}</Text>
          </TouchableOpacity>
        </View>

        <AppButton title={existing ? 'Update Service' : 'Service Add Karein'} onPress={handleSave} loading={loading} />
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
  unitWrap: { marginBottom: 16 },
  unitLabel: { fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 8 },
  unitGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  unitChip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: BORDER_RADIUS.full, backgroundColor: '#F8FAFC', borderWidth: 1.5, borderColor: '#E2E8F0' },
  unitChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  unitChipT: { fontSize: 12, fontWeight: '600', color: '#374151' },
  unitChipTActive: { color: '#fff' },
  statusChip: { borderRadius: 12, paddingVertical: 12, alignItems: 'center', borderWidth: 1.5 },
  statusOn: { backgroundColor: '#F0FDF4', borderColor: '#BBF7D0' },
  statusOff: { backgroundColor: '#FEF2F2', borderColor: '#FECACA' },
  statusText: { fontSize: 13, fontWeight: '700' },
});
