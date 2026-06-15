import { useNavigation, useRoute } from '@react-navigation/native';
import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { clientsApi } from '../../api/clients';
import { AppButton } from '../../components/AppButton';
import { AppInput } from '../../components/AppInput';
import { Client } from '../../types';

export const AddClientScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const existing: Client | undefined = route.params?.client;

  const [name, setName] = useState(existing?.name ?? '');
  const [mobile, setMobile] = useState(existing?.mobile ?? '');
  const [village, setVillage] = useState(existing?.village ?? '');
  const [address, setAddress] = useState(existing?.address ?? '');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!name.trim()) { Alert.alert('Error', 'Naam zaroori hai'); return; }
    if (!mobile.trim()) { Alert.alert('Error', 'Mobile number zaroori hai'); return; }
    if (!existing && !password.trim()) { Alert.alert('Error', 'Password zaroori hai'); return; }
    if (!existing && password.length < 6) { Alert.alert('Error', 'Password kam se kam 6 characters ka hona chahiye'); return; }

    setLoading(true);
    try {
      if (existing) {
        await clientsApi.update(existing.id, {
          name, mobile, village: village || undefined,
          address: address || undefined,
          password: password || undefined,
        });
      } else {
        await clientsApi.create({ name, mobile, village, address, password });
      }
      Alert.alert('✅', existing ? 'Client update ho gaya!' : 'Client add ho gaya!');
      navigation.goBack();
    } catch (err: any) {
      const errors = err?.response?.data?.errors;
      const msg = errors
        ? Object.values(errors).flat().join('\n')
        : err?.response?.data?.message ?? `Error ${err?.response?.status ?? ''}: Kuch galat hua`;
      Alert.alert('Error', msg);
    } finally { setLoading(false); }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: '#F8FAFC' }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={S.content} keyboardShouldPersistTaps="handled">
        <View style={S.card}>
          <AppInput label="Client Name *" value={name} onChangeText={setName} placeholder="Ramesh Kumar" />
          <AppInput label="Mobile Number *" value={mobile} onChangeText={setMobile} keyboardType="phone-pad" placeholder="9876543210" />
          <AppInput label="Village" value={village} onChangeText={setVillage} placeholder="Rampur" />
          <AppInput label="Address" value={address} onChangeText={setAddress} multiline numberOfLines={3} placeholder="Gali no. 5, Rampur, UP" />
          <AppInput
            label={existing ? 'New Password (optional)' : 'Password *'}
            value={password}
            onChangeText={setPassword}
            isPassword
            placeholder="••••••"
          />
        </View>
        <AppButton title={existing ? 'Update Client' : 'Client Add Karein'} onPress={handleSave} loading={loading} />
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
});
