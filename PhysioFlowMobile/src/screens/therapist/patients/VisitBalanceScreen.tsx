import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { appointmentService } from '../../../services/appointmentService';
import { AppCard } from '../../../components/common/AppCard';
import { AppBadge } from '../../../components/common/AppBadge';
import { Colors, Typography, Spacing, Radius } from '../../../theme';
import { format } from 'date-fns';

export function VisitBalanceScreen({ navigation, route }: any) {
  const { patientId } = route.params;

  const { data: balance, isLoading } = useQuery({
    queryKey: ['balance', patientId],
    queryFn: () => appointmentService.getBalance(patientId),
  });

  if (isLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  const transactions = balance?.transactions || [];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Visit Balance</Text>
        <View style={{ width: 32 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <AppCard style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Remaining Sessions</Text>
          <Text style={styles.balanceNum}>{balance?.remaining_sessions ?? 0}</Text>
          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Text style={styles.statNum}>{balance?.total_purchased ?? 0}</Text>
              <Text style={styles.statLabel}>Purchased</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.stat}>
              <Text style={styles.statNum}>{balance?.total_used ?? 0}</Text>
              <Text style={styles.statLabel}>Used</Text>
            </View>
          </View>
        </AppCard>

        <Text style={styles.sectionTitle}>Transaction History</Text>
        {transactions.length === 0 ? (
          <AppCard style={styles.emptyCard}>
            <Text style={styles.emptyText}>No transactions recorded</Text>
          </AppCard>
        ) : (
          transactions.map((tx: any, idx: number) => (
            <AppCard key={idx} style={styles.txCard}>
              <View style={styles.txRow}>
                <View style={styles.txIcon}>
                  <Ionicons
                    name={tx.transaction_type === 'purchase' ? 'add-circle' : 'remove-circle'}
                    size={24}
                    color={tx.transaction_type === 'purchase' ? Colors.success : Colors.warning}
                  />
                </View>
                <View style={styles.txInfo}>
                  <Text style={styles.txType}>{tx.transaction_type === 'purchase' ? 'Purchase' : 'Session Used'}</Text>
                  <Text style={styles.txDate}>{tx.created_at ? format(new Date(tx.created_at), 'MMM d, yyyy') : ''}</Text>
                </View>
                <AppBadge
                  label={`${tx.transaction_type === 'purchase' ? '+' : '-'}${tx.amount}`}
                  variant={tx.transaction_type === 'purchase' ? 'success' : 'warning'}
                  size="sm"
                />
              </View>
            </AppCard>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingTop: 60, paddingHorizontal: Spacing.md, paddingBottom: Spacing.md,
    backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  backBtn: { padding: 4 },
  title: { ...Typography.h3, color: Colors.text },
  content: { padding: Spacing.md, paddingBottom: Spacing.xxl },
  balanceCard: { alignItems: 'center', padding: Spacing.lg, marginBottom: Spacing.md },
  balanceLabel: { ...Typography.body, color: Colors.textSecondary },
  balanceNum: { fontSize: 72, fontWeight: '700', color: Colors.primary, lineHeight: 80 },
  statsRow: { flexDirection: 'row', gap: Spacing.xl, marginTop: Spacing.md },
  stat: { alignItems: 'center' },
  statNum: { ...Typography.h3, color: Colors.text },
  statLabel: { ...Typography.caption, color: Colors.textMuted },
  divider: { width: 1, backgroundColor: Colors.border },
  sectionTitle: { ...Typography.h4, color: Colors.text, marginBottom: Spacing.sm },
  emptyCard: { alignItems: 'center', padding: Spacing.lg },
  emptyText: { ...Typography.body, color: Colors.textMuted },
  txCard: { marginBottom: Spacing.sm },
  txRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  txIcon: {},
  txInfo: { flex: 1 },
  txType: { ...Typography.bodyLarge, color: Colors.text, fontWeight: '600' },
  txDate: { ...Typography.bodySmall, color: Colors.textSecondary },
});
