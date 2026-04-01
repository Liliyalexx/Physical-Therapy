import React from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, ActivityIndicator } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { appointmentService } from '../../../services/appointmentService';
import { patientService } from '../../../services/patientService';
import { AppCard } from '../../../components/common/AppCard';
import { AppBadge } from '../../../components/common/AppBadge';
import { Colors, Typography, Spacing, Radius } from '../../../theme';
import { format } from 'date-fns';

export function BalanceScreen() {
  const { data: profile, isLoading: loadingProfile, refetch: refetchProfile } = useQuery({
    queryKey: ['patient-me'],
    queryFn: patientService.myProfile,
  });

  const patientId = profile?.id;

  const { data: balance, isLoading: loadingBalance, refetch: refetchBalance } = useQuery({
    queryKey: ['balance', patientId],
    queryFn: () => appointmentService.getBalance(patientId),
    enabled: !!patientId,
  });

  const isLoading = loadingProfile || loadingBalance;

  const onRefresh = () => {
    refetchProfile();
    refetchBalance();
  };

  const transactions = balance?.transactions || [];

  if (isLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={Colors.accent} />
      </View>
    );
  }

  const remaining = balance?.remaining_sessions ?? profile?.remaining_sessions ?? 0;
  const totalPurchased = balance?.total_purchased ?? 0;
  const totalUsed = balance?.total_used ?? 0;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Session Balance</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={onRefresh} tintColor={Colors.accent} />}
      >
        {/* Balance Hero */}
        <AppCard style={styles.heroCard}>
          <Text style={styles.heroLabel}>Remaining Sessions</Text>
          <Text style={[styles.heroNumber, remaining === 0 && styles.heroNumberZero]}>
            {remaining}
          </Text>
          {remaining === 0 && (
            <Text style={styles.heroHint}>Contact your therapist to purchase more sessions</Text>
          )}
          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Text style={styles.statNum}>{totalPurchased}</Text>
              <Text style={styles.statLabel}>Total Purchased</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.stat}>
              <Text style={styles.statNum}>{totalUsed}</Text>
              <Text style={styles.statLabel}>Total Used</Text>
            </View>
          </View>
        </AppCard>

        {/* Progress bar */}
        {totalPurchased > 0 && (
          <AppCard style={styles.progressCard}>
            <Text style={styles.progressLabel}>Session Usage</Text>
            <View style={styles.progressBar}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${Math.min((totalUsed / totalPurchased) * 100, 100)}%` as any },
                ]}
              />
            </View>
            <Text style={styles.progressText}>
              {totalUsed} of {totalPurchased} sessions used
            </Text>
          </AppCard>
        )}

        {/* Transaction History */}
        <Text style={styles.sectionTitle}>Transaction History</Text>

        {transactions.length === 0 ? (
          <AppCard style={styles.emptyCard}>
            <Ionicons name="receipt-outline" size={40} color={Colors.textMuted} />
            <Text style={styles.emptyText}>No transactions yet</Text>
          </AppCard>
        ) : (
          transactions.map((tx: any, idx: number) => (
            <AppCard key={idx} style={styles.txCard}>
              <View style={styles.txRow}>
                <View
                  style={[
                    styles.txIcon,
                    { backgroundColor: tx.transaction_type === 'purchase' ? Colors.successLight : Colors.warningLight },
                  ]}
                >
                  <Ionicons
                    name={tx.transaction_type === 'purchase' ? 'add-circle-outline' : 'remove-circle-outline'}
                    size={22}
                    color={tx.transaction_type === 'purchase' ? Colors.success : Colors.warning}
                  />
                </View>
                <View style={styles.txInfo}>
                  <Text style={styles.txType}>
                    {tx.transaction_type === 'purchase' ? 'Sessions Purchased' : 'Session Used'}
                  </Text>
                  <Text style={styles.txDate}>
                    {tx.created_at ? format(new Date(tx.created_at), 'MMM d, yyyy') : ''}
                  </Text>
                </View>
                <AppBadge
                  label={`${tx.transaction_type === 'purchase' ? '+' : '-'}${tx.amount}`}
                  variant={tx.transaction_type === 'purchase' ? 'success' : 'warning'}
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
  header: { padding: Spacing.md, paddingTop: 60 },
  title: { ...Typography.h2, color: Colors.text },
  content: { padding: Spacing.md, paddingTop: 0, paddingBottom: Spacing.xxl },
  heroCard: { alignItems: 'center', padding: Spacing.xl, marginBottom: Spacing.md },
  heroLabel: { ...Typography.body, color: Colors.textSecondary, marginBottom: Spacing.sm },
  heroNumber: { fontSize: 80, fontWeight: '700', color: Colors.accent, lineHeight: 88 },
  heroNumberZero: { color: Colors.error },
  heroHint: { ...Typography.bodySmall, color: Colors.textMuted, textAlign: 'center', marginTop: Spacing.sm },
  statsRow: { flexDirection: 'row', gap: Spacing.xl, marginTop: Spacing.md, borderTopWidth: 1, borderTopColor: Colors.borderLight, paddingTop: Spacing.md },
  stat: { alignItems: 'center' },
  statNum: { ...Typography.h3, color: Colors.text },
  statLabel: { ...Typography.caption, color: Colors.textMuted },
  divider: { width: 1, backgroundColor: Colors.border },
  progressCard: { marginBottom: Spacing.md },
  progressLabel: { ...Typography.body, color: Colors.textSecondary, marginBottom: Spacing.sm },
  progressBar: { height: 10, backgroundColor: Colors.surfaceAlt, borderRadius: Radius.full, overflow: 'hidden', marginBottom: Spacing.sm },
  progressFill: { height: '100%', backgroundColor: Colors.accent, borderRadius: Radius.full },
  progressText: { ...Typography.bodySmall, color: Colors.textSecondary },
  sectionTitle: { ...Typography.h4, color: Colors.text, marginBottom: Spacing.sm },
  emptyCard: { alignItems: 'center', gap: Spacing.md, padding: Spacing.xl },
  emptyText: { ...Typography.body, color: Colors.textMuted },
  txCard: { marginBottom: Spacing.sm },
  txRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  txIcon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  txInfo: { flex: 1 },
  txType: { ...Typography.bodyLarge, color: Colors.text, fontWeight: '600' },
  txDate: { ...Typography.bodySmall, color: Colors.textSecondary },
});
