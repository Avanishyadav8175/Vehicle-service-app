import { useNavigation, useRoute } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { clientsApi } from '../../api/clients';
import { invoicesApi } from '../../api/services';
import { AppButton } from '../../components/AppButton';
import { AppInput } from '../../components/AppInput';
import { Client } from '../../types';
import { BORDER_RADIUS, COLORS, SPACING } from '../../utils/constants';
import { today } from '../../utils/helpers';

export const CreateInvoiceScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const preClientId: number | undefined = route.params?.clientId;

  const [clients, setClients] = useState<Client[]>([]);
  const [clientId, setClientId] = useState<number | null>(preClientId ?? null);
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState(today());
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    clientsApi.getAll({ page: 1 }).then(r => setClients(r.data));
    const now = new Date();
    setFromDate(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`);
  }, []);

  const handleCreate = async () => {
    if (!clientId) { Alert.alert('Error', 'Client select karein'); return; }
    if (!fromDate || !toDate) { Alert.alert('Error', 'Dates fill karein'); return; }
    setLoading(true);
    try {
      const invoice = await invoicesApi.create({ client_id: clientId, from_date: fromDate, to_date: toDate, notes });
      Alert.alert('Success', 'Invoice ban gayi!');
      navigation.replace('InvoiceDetail', { invoiceId: invoice.id });
    } catch (err: any) {
      Alert.alert('Error', err?.response?.data?.message ?? 'Kuch galat hua');
    } finally { setLoading(false); }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: COLORS.background }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.section}>
          <Text style={styles.label}>Client *</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {clients.map(c => (
              <TouchableOpacity key={c.id} style={[styles.chip, clientId === c.id && styles.chipActive]} onPress={() => setClientId(c.id)}>
                <Text style={[styles.chipText, clientId === c.id && styles.chipTextActive]}>{c.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
        <AppInput label="From Date *" value={fromDate} onChangeText={setFromDate} placeholder="YYYY-MM-DD" />
        <AppInput label="To Date *" value={toDate} onChangeText={setToDate} placeholder="YYYY-MM-DD" />
        <AppInput label="Notes" value={notes} onChangeText={setNotes} multiline numberOfLines={3} placeholder="Optional" />
        <AppButton title="Generate Invoice" onPress={handleCreate} loading={loading} />
        <AppButton title="Cancel" onPress={() => navigation.goBack()} variant="outline" style={{ marginTop: SPACING.sm }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  content: { padding: SPACING.md, paddingBottom: 40 },
  section: { marginBottom: SPACING.md },
  label: { fontSize: 13, fontWeight: '500', color: COLORS.text, marginBottom: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: BORDER_RADIUS.full, backgroundColor: COLORS.white, borderWidth: 1.5, borderColor: COLORS.border, marginRight: 8 },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontSize: 13, color: COLORS.text },
  chipTextActive: { color: COLORS.white, fontWeight: '600' },
});
