import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView, Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { authApi } from '../../api/auth';
import { useAuthStore } from '../../store/authStore';

export const LoginScreen: React.FC = () => {
  const { setAuth } = useAuthStore();
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!login.trim() || !password.trim()) {
      Alert.alert('Error', 'Email/Mobile aur Password daalna zaroori hai');
      return;
    }
    setLoading(true);
    try {
      const res = await authApi.login({ login: login.trim(), password });
      await setAuth(res.token, res.user);
    } catch (err: any) {
      const msg = err?.response?.data?.message
        ?? err?.response?.data?.errors?.login?.[0]
        ?? 'Login fail ho gaya. Dobara try karein.';
      Alert.alert('Login Failed', msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

        {/* Top Brand */}
        <View style={styles.brand}>
          <View style={styles.logoWrap}>
            <Text style={styles.logoEmoji}>🚜</Text>
          </View>
          <Text style={styles.brandName}>Vehicle Service</Text>
          <Text style={styles.brandSub}>Management System</Text>
        </View>

        {/* Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>लॉगिन करें</Text>
          <Text style={styles.cardSub}>अपना अकाउंट एक्सेस करें</Text>

          {/* Email Input */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>ईमेल / मोबाइल नंबर</Text>
            <View style={styles.inputWrap}>
              <Text style={styles.inputIcon}>👤</Text>
              <TextInput
                style={styles.input}
                placeholder="admin@vehicle.com"
                placeholderTextColor="#94A3B8"
                value={login}
                onChangeText={setLogin}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>
          </View>

          {/* Password Input */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>पासवर्ड</Text>
            <View style={styles.inputWrap}>
              <Text style={styles.inputIcon}>🔒</Text>
              <TextInput
                style={styles.input}
                placeholder="••••••••"
                placeholderTextColor="#94A3B8"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPass}
              />
              <TouchableOpacity onPress={() => setShowPass(!showPass)} style={styles.eyeBtn}>
                <Text style={styles.eyeIcon}>{showPass ? '🙈' : '👁️'}</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Login Button */}
          <TouchableOpacity
            style={[styles.loginBtn, loading && styles.loginBtnDisabled]}
            onPress={handleLogin}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading
              ? <ActivityIndicator color="#fff" size="small" />
              : <Text style={styles.loginBtnText}>लॉगिन करें →</Text>
            }
          </TouchableOpacity>

          {/* Demo Hint */}
          <View style={styles.demoBox}>
            <Text style={styles.demoTitle}>Demo Credentials</Text>
            <Text style={styles.demoRow}>Admin: admin@vehicle.com / password</Text>
            <Text style={styles.demoRow}>Client: ramesh@example.com / password</Text>
            <Text style={styles.demoRow}>Driver: driver@vehicle.com / password</Text>
          </View>
        </View>

        <Text style={styles.footer}>© 2026 Vehicle Service Management</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F97316' },
  scroll: { flexGrow: 1, paddingHorizontal: 20, paddingBottom: 32 },

  brand: { alignItems: 'center', paddingTop: 60, paddingBottom: 32 },
  logoWrap: {
    width: 88, height: 88, borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center', justifyContent: 'center', marginBottom: 16,
  },
  logoEmoji: { fontSize: 44 },
  brandName: { fontSize: 26, fontWeight: '800', color: '#fff', letterSpacing: 0.3 },
  brandSub: { fontSize: 14, color: 'rgba(255,255,255,0.8)', marginTop: 4 },

  card: {
    backgroundColor: '#fff', borderRadius: 24, padding: 24,
    shadowColor: '#000', shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15, shadowRadius: 24, elevation: 10,
  },
  cardTitle: { fontSize: 22, fontWeight: '800', color: '#0F172A', marginBottom: 4 },
  cardSub: { fontSize: 14, color: '#64748B', marginBottom: 24 },

  inputGroup: { marginBottom: 16 },
  inputLabel: { fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 8 },
  inputWrap: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1.5, borderColor: '#E2E8F0', borderRadius: 12,
    backgroundColor: '#F8FAFC', paddingHorizontal: 14,
  },
  inputIcon: { fontSize: 16, marginRight: 10 },
  input: { flex: 1, paddingVertical: 13, fontSize: 15, color: '#0F172A' },
  eyeBtn: { padding: 4 },
  eyeIcon: { fontSize: 16 },

  loginBtn: {
    backgroundColor: '#F97316', borderRadius: 14,
    paddingVertical: 15, alignItems: 'center', marginTop: 8,
    shadowColor: '#F97316', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35, shadowRadius: 12, elevation: 6,
  },
  loginBtnDisabled: { opacity: 0.7 },
  loginBtnText: { color: '#fff', fontSize: 16, fontWeight: '700', letterSpacing: 0.3 },

  demoBox: {
    marginTop: 20, backgroundColor: '#F8FAFC', borderRadius: 12,
    padding: 14, borderWidth: 1, borderColor: '#E2E8F0',
  },
  demoTitle: { fontSize: 12, fontWeight: '700', color: '#64748B', marginBottom: 6 },
  demoRow: { fontSize: 11, color: '#94A3B8', marginTop: 3 },

  footer: { textAlign: 'center', color: 'rgba(255,255,255,0.6)', fontSize: 12, marginTop: 24 },
});
