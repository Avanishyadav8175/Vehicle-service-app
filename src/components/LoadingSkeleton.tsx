import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { BORDER_RADIUS, COLORS, SPACING } from '../utils/constants';

export const SkeletonBox: React.FC<{ width?: number | string; height?: number; style?: any }> = ({
  width = '100%', height = 16, style,
}) => {
  const anim = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(anim, { toValue: 1, duration: 800, useNativeDriver: true }),
        Animated.timing(anim, { toValue: 0.3, duration: 800, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  return (
    <Animated.View
      style={[{ width, height, backgroundColor: COLORS.border, borderRadius: BORDER_RADIUS.sm, opacity: anim }, style]}
    />
  );
};

export const CardSkeleton: React.FC = () => (
  <View style={styles.card}>
    <SkeletonBox height={14} width="60%" />
    <SkeletonBox height={24} width="40%" style={{ marginTop: 8 }} />
    <SkeletonBox height={12} width="50%" style={{ marginTop: 6 }} />
  </View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
  },
});
