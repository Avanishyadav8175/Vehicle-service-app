import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, TextInputProps, TouchableOpacity, View, ViewStyle } from 'react-native';

interface Props extends TextInputProps {
  label?: string;
  error?: string;
  isPassword?: boolean;
  style?: ViewStyle;
}

export const AppInput: React.FC<Props> = ({ label, error, isPassword, style, ...props }) => {
  const [showPass, setShowPass] = useState(false);

  return (
    <View style={[S.container, style]}>
      {label ? <Text style={S.label}>{label}</Text> : null}
      <View style={[S.inputWrap, error ? S.inputError : null]}>
        <TextInput
          style={S.input}
          placeholderTextColor="#94A3B8"
          secureTextEntry={isPassword && !showPass}
          {...props}
        />
        {isPassword && (
          <TouchableOpacity onPress={() => setShowPass(!showPass)} style={S.eyeBtn}>
            <Text style={S.eyeIcon}>{showPass ? '🙈' : '👁️'}</Text>
          </TouchableOpacity>
        )}
      </View>
      {error ? <Text style={S.error}>{error}</Text> : null}
    </View>
  );
};

const S = StyleSheet.create({
  container: { marginBottom: 16 },
  label: { fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 6 },
  inputWrap: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1.5, borderColor: '#E2E8F0', borderRadius: 12,
    backgroundColor: '#F8FAFC', paddingHorizontal: 14,
  },
  input: { flex: 1, paddingVertical: 12, fontSize: 14, color: '#0F172A' },
  inputError: { borderColor: '#EF4444' },
  eyeBtn: { padding: 4 },
  eyeIcon: { fontSize: 16 },
  error: { fontSize: 11, color: '#EF4444', marginTop: 4 },
});
