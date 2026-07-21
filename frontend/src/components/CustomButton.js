import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useTheme } from '../context/ThemeContext';

export default function CustomButton({
  title,
  onPress,
  variant = 'primary', // 'primary' | 'outline' | 'danger'
  loading = false,
  disabled = false,
  style,
}) {
  const { colors } = useTheme();

  const isOutline = variant === 'outline';
  const isDanger = variant === 'danger';

  const backgroundColor = isOutline ? 'transparent' : isDanger ? colors.danger : colors.primary;
  const textColor = isOutline ? colors.primary : '#FFFFFF';
  const borderColor = isOutline ? colors.primary : 'transparent';

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      disabled={disabled || loading}
      style={[
        styles.button,
        { backgroundColor, borderColor, opacity: disabled ? 0.6 : 1 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <Text style={[styles.text, { color: textColor }]}>{title}</Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 52,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { fontSize: 16, fontWeight: '700' },
});
