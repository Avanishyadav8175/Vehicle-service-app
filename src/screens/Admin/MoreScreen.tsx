import { useNavigation } from '@react-navigation/native';
import React from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { authApi } from '../../api/auth';
import { useAuthStore } from '../../store/authStore';
import { COLORS } from '../../utils/constants';

const SECTIONS = [
  {
    title: 'Management',
    items: [
      { icon: '⚙️', label: 'Services', screen: 'Services', color: '#7C3AED', bg: '#F3E8FF' },
      { icon: '🚜', label: 'Vehicles', screen: 'Vehicles', color: '#D97706', bg: '#FEF3C7' },
      { icon: '🧑‍✈️', label: 'Drivers', screen: 'Drivers', color: '#0891B2', bg: '#CFFAFE' },
      { icon: '👥', label: 'Sub-Admins', screen: 'SubAdmins', color: '#7C3AED', bg: '#EDE9FE' },
    ],
  },
  {
    title: 'Finance',
    items: [
      { icon: '🧾', label: 'Invoices', screen: 'Invoices', color: '#0F172A', bg: '#F1F5F9' },
      { icon: '📊', label: 'Analytics', screen: 'Analytics', color: '#059669', bg: '#D1FAE5' },
      { icon: '📋', label: 'Reports', screen: 'Reports', color: '#2563EB', bg: '#DBEAFE' },
      { icon: '🔔', label: 'Reminders', screen: 'Reminders', color: '#D97706', bg: '#FEF3C7' },
    ],
  },
  {
    title: 'Communication',
    items: [
      { icon: '💬', label: 'Messages', screen: 'Messages', color: '#0891B2', bg: '#CFFAFE' },
    ],
  },
  {
    title: 'Account',
    items: [
      { icon: '⚙️', label: 'Settings', screen: 'Settings', color: '#475569', bg: '#F1F5F9' },
      { icon: '👤', label: 'Profile', screen: 'AdminProfile', color: '#DC2626', bg: '#FEE2E2' },
    ],
  },
];

export const MoreScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { user, clearAuth } = useAuthStore();

  const handleLogout = () => {
    Alert.alert('Logout', 'Kya aap logout karna chahte hain?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout', style: 'destructive', onPress: async () => {
          try { await authApi.logout(); } catch { }
          await clearAuth();
        }
      },
    ]);
  };

  return (
    <ScrollView style={S.root} contentContainerStyle={S.content} showsVerticalScrollIndicator={false}>

      {/* User Card */}
      <View style={S.userCard}>
        <View style={S.userAva}>
          <Text style={S.userAvaT}>{(user?.name ?? 'A')[0].toUpperCase()}</Text>
        </View>
        <View style={S.userInfo}>
          <Text style={S.userName}>{user?.name}</Text>
          <Text style={S.userRole}>{user?.role?.replace('_', ' ').toUpperCase()}</Text>
          {user?.business_name ? <Text style={S.userBiz}>{user.business_name}</Text> : null}
        </View>
      </View>

      {/* Sections */}
      {SECTIONS.map((section, si) => (
        <View key={si} style={S.section}>
          <Text style={S.sectionTitle}>{section.title}</Text>
          <View style={S.grid}>
            {section.items.map((item, i) => (
              <TouchableOpacity
                key={i}
                style={S.menuCard}
                onPress={() => navigation.navigate(item.screen)}
                activeOpacity={0.75}
              >
                <View style={[S.menuIcon, { backgroundColor: item.bg }]}>
                  <Text style={{ fontSize: 26 }}>{item.icon}</Text>
                </View>
                <Text style={S.menuLabel}>{item.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      ))}

      {/* Logout */}
      <TouchableOpacity style={S.logoutBtn} onPress={handleLogout} activeOpacity={0.85}>
        <Text style={S.logoutIcon}>🚪</Text>
        <Text style={S.logoutText}>Logout</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const S = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F8FAFC' },
  content: { padding: 20, paddingBottom: 100 },

  userCard: {
    backgroundColor: '#1E293B', borderRadius: 20, padding: 20,
    flexDirection: 'row', alignItems: 'center', marginBottom: 24,
  },
  userAva: { width: 56, height: 56, borderRadius: 18, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  userAvaT: { color: '#fff', fontWeight: '800', fontSize: 22 },
  userInfo: {},
  userName: { fontSize: 17, fontWeight: '700', color: '#F1F5F9' },
  userRole: { fontSize: 11, color: '#94A3B8', marginTop: 3, letterSpacing: 0.5 },
  userBiz: { fontSize: 12, color: '#64748B', marginTop: 2 },

  section: { marginBottom: 20 },
  sectionTitle: { fontSize: 12, fontWeight: '700', color: '#94A3B8', letterSpacing: 0.8, marginBottom: 10, textTransform: 'uppercase' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  menuCard: {
    width: '22%',
    backgroundColor: '#fff', borderRadius: 16,
    padding: 12, alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
  },
  menuIcon: { width: 50, height: 50, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  menuLabel: { fontSize: 11, fontWeight: '600', color: '#374151', textAlign: 'center' },

  logoutBtn: {
    backgroundColor: '#FEF2F2', borderRadius: 16, padding: 16,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
    borderWidth: 1.5, borderColor: '#FECACA',
  },
  logoutIcon: { fontSize: 20 },
  logoutText: { fontSize: 15, fontWeight: '700', color: '#EF4444' },
});
