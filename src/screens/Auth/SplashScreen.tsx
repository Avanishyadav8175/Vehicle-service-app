import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useAuthStore } from '../../store/authStore';
import { COLORS } from '../../utils/constants';

export const SplashScreen: React.FC = () => {
  const { loadFromStorage } = useAuthStore();

  useEffect(() => {
    loadFromStorage(); // fire and forget — RootNavigator handles redirect
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.logoBox}>
        <Text style={styles.logoIcon}>🚜</Text>
      </View>
      <Text style={styles.title}>Vehicle Service</Text>
      <Text style={styles.subtitle}>Management System</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoBox: {
    width: 100, height: 100,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  logoIcon: { fontSize: 56 },
  title: { fontSize: 28, fontWeight: 'bold', color: COLORS.white },
  subtitle: { fontSize: 14, color: 'rgba(255,255,255,0.75)', marginTop: 6 },
});
