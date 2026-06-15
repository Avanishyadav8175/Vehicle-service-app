import { useNavigation, useRoute } from '@react-navigation/native';
import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { driversApi } from '../../api/services';
import { AppButton } from '../../components/AppButton';
import { AppInput } from '../../components/AppInput';
import { Driver } from '../../types';

export const AddDriverScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const existing: Driver | undefined = route.params?.driver;

  const [name, setName] = useState(existing?.name ?? '');
  const [mobile, setMobile] = useState(existing?.mobile ?? '');
  const [email, setEmail] = useState('');
  const [salary, setSalary] = useState(existing?.salary ? String(existing.salary) : '');
  const [commission, setCommission] = useState(existing?.commission_percent ? String(existing.commission_percent) : '');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!name.trim()) { Alert.alert('Error', 'Driver naam zaroori hai'); return; }
    setLoading(true);
    try {
      const data = {
        name,
        mobile: mobile || undefined,
        email: email || undefined,
        salary: parseFloat(salary) || 0,
        commission_percent: parseFloat(commission) || 0,
        password: password || undefined,
      };
      if (existing) {
        await driversApi.update(existing.id, data);
      } else {
        await driversApi.create(data);
      }
      Alert.alert('✅', existing ? 'Driver update ho gaya!' : 'Driver add ho gaya!');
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
          <AppInput label="Driver Name *" value={name} onChangeText={setName} placeholder="Ramkhelawan" />
          <AppInput label="Mobile" value={mobile} onChangeText={setMobile} keyboardType="phone-pad" placeholder="9876543210" />
          <AppInput label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" placeholder="Optional" />
          <AppInput label="Salary (₹/month)" value={salary} onChangeText={setSalary} keyboardType="decimal-pad" placeholder="15000" />
          <AppInput label="Commission (%)" value={commission} onChangeText={setCommission} keyboardType="decimal-pad" placeholder="5" />
          <AppInput label={existing ? 'New Password' : 'Password for Driver Login'} value={password} onChangeText={setPassword} isPassword placeholder="Optional" />
        </View>
        <AppButton title={existing ? 'Update Driver' : 'Driver Add Karein'} onPress={handleSave} loading={loading} />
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
