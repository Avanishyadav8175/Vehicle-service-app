import React, { useState } from 'react';
import {
  Alert, KeyboardAvoidingView, Platform,
  ScrollView, StyleSheet, Text, TouchableOpacity, View,
} from 'react-native';
import apiClient from '../../api/client';
import { AppButton } from '../../components/AppButton';
import { AppInput } from '../../components/AppInput';
import { useAuthStore } from '../../store/authStore';
import { COLORS } from '../../utils/constants';

export const SettingsScreen: React.FC = () => {
  const { user, updateUser } = useAuthStore();
  const [bizName, setBizName] = useState(user?.business_name ?? '');
  const [bizPhone, setBizPhone] = useState(user?.business_phone ?? '');
  const [bizAddress, setBizAddress] = useState(user?.business_address ?? '');
  const [gst, setGst] = useState(user?.gst_number ?? '');
  const [locale, setLocale] = useState<'hi' | 'en'>(user?.locale ?? 'hi');
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    setLoading(true);
    try {
      const res = await apiClient.post('/admin/settings', {
        business_name: bizName,
        business_phone: bizPhone,
        business_address: bizAddress,
        gst_number: gst,
        locale,
      });
      updateUser({ ...user!, ...res.data });
      Alert.alert('✅', 'Settings save ho gayi!');
    } catch (err: any) {
      Alert.alert('Error', err?.response?.data?.message ?? 'Kuch galat hua');
    } finally { setLoading(false); }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: '#F8FAFC' }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={S.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

        {/* Business Info */}
        <View style={S.card}>
          <Text style={S.cardTitle}>🏢 Business Information</Text>
          <AppInput label="Business Name" value={bizName} onChangeText={setBizName} placeholder="Rajesh Tractor Service" />
          <AppInput label="Business Phone" value={bizPhone} onChangeText={setBizPhone} keyboardType="phone-pad" placeholder="9876543210" />
          <AppInput label="Business Address" value={bizAddress} onChangeText={setBizAddress} multiline numberOfLines={3} placeholder="Gali no. 5, Rampur, UP" />
          <AppInput label="GST Number" value={gst} onChangeText={setGst} placeholder="22AAAAA0000A1Z5" autoCapitalize="characters" />
        </View>

        {/* Language */}
        <View style={S.card}>
          <Text style={S.cardTitle}>🌐 Language / भाषा</Text>
          <View style={S.langRow}>
            <TouchableOpacity
              style={[S.langBtn, locale === 'hi' && S.langBtnActive]}
              onPress={() => setLocale('hi')}
              activeOpacity={0.8}
            >
              <Text style={[S.langBtnText, locale === 'hi' && S.langBtnTextActive]}>🇮🇳 हिंदी</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[S.langBtn, locale === 'en' && S.langBtnActive]}
              onPress={() => setLocale('en')}
              activeOpacity={0.8}
            >
              <Text style={[S.langBtnText, locale === 'en' && S.langBtnTextActive]}>🇬🇧 English</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Account Info */}
        <View style={S.card}>
          <Text style={S.cardTitle}>👤 Account Info</Text>
          <View style={S.infoRow}>
            <Text style={S.infoLabel}>Name</Text>
            <Text style={S.infoVal}>{user?.name}</Text>
          </View>
          <View style={S.infoRow}>
            <Text style={S.infoLabel}>Email</Text>
            <Text style={S.infoVal}>{user?.email ?? '—'}</Text>
          </View>
          <View style={S.infoRow}>
            <Text style={S.infoLabel}>Role</Text>
            <Text style={S.infoVal}>{user?.role?.replace('_', ' ').toUpperCase()}</Text>
          </View>
        </View>

        <AppButton title="💾 Settings Save Karein" onPress={handleSave} loading={loading} />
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
  cardTitle: { fontSize: 15, fontWeight: '700', color: '#0F172A', marginBottom: 16 },
  langRow: { flexDirection: 'row', gap: 12 },
  langBtn: {
    flex: 1, paddingVertical: 12, borderRadius: 12, alignItems: 'center',
    backgroundColor: '#F8FAFC', borderWidth: 1.5, borderColor: '#E2E8F0',
  },
  langBtnActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  langBtnText: { fontSize: 14, fontWeight: '600', color: '#64748B' },
  langBtnTextActive: { color: '#fff' },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#F8FAFC' },
  infoLabel: { fontSize: 13, color: '#94A3B8' },
  infoVal: { fontSize: 13, fontWeight: '600', color: '#0F172A' },
});
