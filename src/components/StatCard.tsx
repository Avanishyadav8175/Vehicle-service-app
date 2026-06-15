import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BORDER_RADIUS, COLORS, SPACING } from '../utils/constants';

interface Props {
  label: string;
  value: string;
  icon?: string;
  color?: string;
  bgColor?: string;
}

export const StatCard: React.FC<Props> = ({ label, value, color = COLORS.primary, bgColor = COLORS.primaryLight }) => {
  return (
    <View style={styles.card}>
      <View style={[styles.iconBox, { backgroundColor: bgColor }]}>
        <Text style={[styles.iconText, { color }]}>₹</Text>
      </View>
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    flex: 1,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 4,
    elevation: 2,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: BORDER_RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  iconText: { fontSize: 16, fontWeight: 'bold' },
  value: { fontSize: 20, fontWeight: 'bold', color: COLORS.text, marginBottom: 2 },
  label: { fontSize: 11, color: COLORS.textSecondary },
});
