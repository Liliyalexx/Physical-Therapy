import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, Typography, Radius, Spacing } from '../../theme';

type BadgeVariant = 'primary' | 'accent' | 'success' | 'warning' | 'error' | 'neutral';

interface Props {
  label: string;
  variant?: BadgeVariant;
  size?: 'sm' | 'md';
}

const BG: Record<BadgeVariant, string> = {
  primary: Colors.primary,
  accent: Colors.accentLight,
  success: Colors.successLight,
  warning: Colors.warningLight,
  error: Colors.errorLight,
  neutral: Colors.surfaceAlt,
};

const FG: Record<BadgeVariant, string> = {
  primary: Colors.textOnPrimary,
  accent: Colors.primary,
  success: Colors.success,
  warning: Colors.warning,
  error: Colors.error,
  neutral: Colors.textSecondary,
};

export function AppBadge({ label, variant = 'neutral', size = 'md' }: Props) {
  return (
    <View style={[styles.badge, { backgroundColor: BG[variant] }, size === 'sm' && styles.small]}>
      <Text style={[styles.label, { color: FG[variant] }, size === 'sm' && styles.smallText]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    alignSelf: 'flex-start',
  },
  label: { ...Typography.label, fontSize: 12 },
  small: { paddingHorizontal: 6, paddingVertical: 2 },
  smallText: { fontSize: 10 },
});
