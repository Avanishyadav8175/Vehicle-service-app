import { useNavigation, useRoute } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { clientsApi } from '../../api/clients';
import { paymentsApi } from '../../api/payments';
import { AppButton } from '../../components/AppButton';
import { AppInput } from '../../components/AppInput';
import { Client, Payment } from '../../types';
import { BORDER_RADIUS, COLORS } from '../../utils/constants';
import { today } from '../../utils/helpers';

const METHODS = [
  { label: '💵 Cash', value: 'cash' },
  { label: '📱 Online', value: 'online' },
  { label: '🏦 Cheque', value: 'cheque' },
];

export const AddPaymentScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const existing: Payment | undefined = route.params?.payment;
  const preClientId: number | undefined = route.params?.clientId;

  const [clients, setClients] = useState<Client[]>([]);
  const [clientId, setClientId] = useState<number | null>(existing?.client_id ?? preClientId ?? null);
  const [amount, setAmount] = useState(existing?.amount ? String(existing.amount) : '');
  const [paymentDate, setPaymentDate] = useState(existing?.payment_date ?? today());
  const [method, setMethod] = useState<'cash' | 'online' | 'cheque'>(existing?.payment_method ?? 'cash');
  const [refNo, setRefNo] = useState(existing?.reference_no ?? '');
  const [notes, setNotes] = useState(existing?.notes ?? '');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    clientsApi.getAll({ page: 1 }).then(r => setClients(r.data)).catch(() => { });
  }, []);

  const handleSave = async () => {
    if (!clientId) { Alert.alert('Error', 'Client select karein'); return; }
    if (!amount || parseFloat(amount) <= 0) { Alert.alert('Error', 'Amount daalna zaroori hai'); return; }

    setLoading(true);
    try {
      if (existing) {
        await paymentsApi.update(existing.id, {
          amount: parseFloat(amount), payment_date: paymentDate,
          payment_method: method, reference_no: refNo || undefined, notes: notes || undefined,
        });
      } else {
        await paymentsApi.create({
          client_id: clientId, amount: parseFloat(amount),
          payment_date: paymentDate, payment_method: method,
          reference_no: refNo || undefined, notes: notes || undefined,
        });
      }
      Alert.alert('✅', existing ? 'Payment update ho gayi!' : 'Payment add ho gayi!');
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
          {/* Client */}
          <View style={S.section}>
            <Text style={S.label}>Client *</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {clients.map(c => (
                <TouchableOpacity
                  key={c.id}
                  style={[S.chip, clientId === c.id && S.chipActive]}
                  onPress={() => setClientId(c.id)}
                  activeOpacity={0.75}
                >
                  <Text style={[S.chipT, clientId === c.id && S.chipTActive]}>{c.name}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <AppInput label="Amount (₹) *" value={amount} onChangeText={setAmount} keyboardType="decimal-pad" placeholder="e.g. 5000" />
          <AppInput label="Payment Date *" value={paymentDate} onChangeText={setPaymentDate} placeholder="YYYY-MM-DD" />

          {/* Method */}
          <View style={S.section}>
            <Text style={S.label}>Payment Method *</Text>
            <View style={S.methodRow}>
              {METHODS.map(m => (
                <TouchableOpacity
                  key={m.value}
                  style={[S.methodBtn, method === m.value && S.methodBtnActive]}
                  onPress={() => setMethod(m.value as any)}
                  activeOpacity={0.75}
                >
                  <Text style={[S.methodBtnT, method === m.value && S.methodBtnTActive]}>{m.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <AppInput label="Reference No" value={refNo} onChangeText={setRefNo} placeholder="Optional" />
          <AppInput label="Notes" value={notes} onChangeText={setNotes} multiline numberOfLines={2} placeholder="Optional" />
        </View>

        <AppButton title={existing ? 'Update Payment' : 'Payment Add Karein'} onPress={handleSave} loading={loading} />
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
  section: { marginBottom: 16 },
  label: { fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: BORDER_RADIUS.full, backgroundColor: '#F8FAFC', borderWidth: 1.5, borderColor: '#E2E8F0', marginRight: 8 },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipT: { fontSize: 13, fontWeight: '600', color: '#374151' },
  chipTActive: { color: '#fff' },
  methodRow: { flexDirection: 'row', gap: 8 },
  methodBtn: { flex: 1, paddingVertical: 12, borderRadius: 12, alignItems: 'center', backgroundColor: '#F8FAFC', borderWidth: 1.5, borderColor: '#E2E8F0' },
  methodBtnActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  methodBtnT: { fontSize: 12, fontWeight: '600', color: '#374151' },
  methodBtnTActive: { color: '#fff' },
});
