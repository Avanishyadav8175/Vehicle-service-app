import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { getStatusColor } from '../utils/helpers';

interface Props {
  status: string;
  label?: string;
}

export const Badge: React.FC<Props> = ({ status, label }) => {
  const { bg, text } = getStatusColor(status);
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[styles.text, { color: text }]}>{label ?? status}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  text: { fontSize: 11, fontWeight: '600', textTransform: 'capitalize' },
});
