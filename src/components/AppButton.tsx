import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, ViewStyle } from 'react-native';

interface Props {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: 'primary' | 'secondary' | 'danger' | 'outline';
  style?: ViewStyle;
}

export const AppButton: React.FC<Props> = ({
  title, onPress, loading, disabled, variant = 'primary', style,
}) => {
  const bg =
    variant === 'primary' ? '#F97316' :
      variant === 'danger' ? '#EF4444' :
        variant === 'secondary' ? '#F1F5F9' :
          'transparent';

  const textColor =
    variant === 'outline' ? '#F97316' :
      variant === 'secondary' ? '#374151' :
        '#fff';

  const borderColor = variant === 'outline' ? '#F97316' : 'transparent';

  return (
    <TouchableOpacity
      style={[
        S.btn,
        { backgroundColor: bg, borderColor, borderWidth: variant === 'outline' ? 1.5 : 0 },
        (disabled || loading) && S.disabled,
        style,
      ]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.85}
    >
      {loading
        ? <ActivityIndicator color={textColor} size="small" />
        : <Text style={[S.text, { color: textColor }]}>{title}</Text>
      }
    </TouchableOpacity>
  );
};

const S = StyleSheet.create({
  btn: {
    paddingVertical: 14, paddingHorizontal: 24,
    borderRadius: 14, alignItems: 'center', justifyContent: 'center',
  },
  disabled: { opacity: 0.6 },
  text: { fontSize: 15, fontWeight: '700' },
});
