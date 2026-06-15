import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { authApi } from '../../api/auth';
import { AppButton } from '../../components/AppButton';
import { AppInput } from '../../components/AppInput';
import { useAuthStore } from '../../store/authStore';
import { BORDER_RADIUS, COLORS, SPACING } from '../../utils/constants';

export const ClientProfileScreen: React.FC = () => {
  const { user, updateUser, clearAuth } = useAuthStore();
  const [name, setName] = useState(user?.name ?? '');
  const [curPass, setCurPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [loading, setLoading] = useState(false);
  const [passLoading, setPassLoading] = useState(false);

  const handleUpdate = async () => {
    setLoading(true);
    try {
      const updated = await authApi.updateProfile({ name });
      updateUser(updated);
      Alert.alert('Success', 'Profile update ho gayi!');
    } catch (err: any) {
      Alert.alert('Error', err?.response?.data?.message ?? 'Kuch galat hua');
    } finally { setLoading(false); }
  };

  const handleChangePassword = async () => {
    if (newPass !== confirmPass) { Alert.alert('Error', 'Passwords match nahi kar rahe'); return; }
    setPassLoading(true);
    try {
      await authApi.changePassword({ current_password: curPass, password: newPass, password_confirmation: confirmPass });
      Alert.alert('Success', 'Password change ho gaya!');
      setCurPass(''); setNewPass(''); setConfirmPass('');
    } catch (err: any) {
      Alert.alert('Error', err?.response?.data?.message ?? 'Kuch galat hua');
    } finally { setPassLoading(false); }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: COLORS.background }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.avatarSection}>
          <View style={styles.avatar}><Text style={styles.avatarText}>{(user?.name ?? 'C')[0].toUpperCase()}</Text></View>
          <Text style={styles.userName}>{user?.name}</Text>
          <Text style={styles.userRole}>Client</Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Profile</Text>
          <AppInput label="Name" value={name} onChangeText={setName} placeholder="Your name" />
          <AppButton title="Update" onPress={handleUpdate} loading={loading} />
        </View>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Change Password</Text>
          <AppInput label="Current Password" value={curPass} onChangeText={setCurPass} isPassword placeholder="••••••" />
          <AppInput label="New Password" value={newPass} onChangeText={setNewPass} isPassword placeholder="••••••" />
          <AppInput label="Confirm Password" value={confirmPass} onChangeText={setConfirmPass} isPassword placeholder="••••••" />
          <AppButton title="Change Password" onPress={handleChangePassword} loading={passLoading} />
        </View>
        <AppButton title="🚪 Logout" onPress={async () => { try { await authApi.logout(); } catch { } await clearAuth(); }} variant="danger" />
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  content: { padding: SPACING.md, paddingBottom: 40 },
  avatarSection: { alignItems: 'center', marginBottom: SPACING.lg },
  avatar: { width: 70, height: 70, borderRadius: 35, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  avatarText: { color: COLORS.white, fontWeight: 'bold', fontSize: 28 },
  userName: { fontSize: 18, fontWeight: 'bold', color: COLORS.text },
  userRole: { fontSize: 12, color: COLORS.textSecondary, marginTop: 4 },
  card: {
    backgroundColor: COLORS.white, borderRadius: BORDER_RADIUS.md, padding: SPACING.md, marginBottom: SPACING.md,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 2,
  },
  cardTitle: { fontSize: 15, fontWeight: '600', color: COLORS.text, marginBottom: SPACING.md },
});
