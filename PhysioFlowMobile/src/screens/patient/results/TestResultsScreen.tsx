import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../../services/api';
import { AppCard } from '../../../components/common/AppCard';
import { Colors, Typography, Spacing, Radius } from '../../../theme';

interface TestResult {
  id: string;
  stage: 'start' | 'mid_term' | 'final';
  stage_display: string;
  test_date: string;
  pain_score: number | null;
  mobility_score: number | null;
  strength_score: number | null;
  functional_score: number | null;
  notes: string;
}

function ScoreBar({ label, value, max = 100, inverted = false }: { label: string; value: number | null; max?: number; inverted?: boolean }) {
  if (value === null || value === undefined) return null;
  const pct = Math.min(100, (value / max) * 100);
  const good = inverted ? pct < 50 : pct >= 50;
  return (
    <View style={barStyles.container}>
      <View style={barStyles.row}>
        <Text style={barStyles.label}>{label}</Text>
        <Text style={[barStyles.value, { color: good ? Colors.success : Colors.error }]}>{value}{max === 10 ? '/10' : '%'}</Text>
      </View>
      <View style={barStyles.track}>
        <View style={[barStyles.fill, { width: `${pct}%` as any, backgroundColor: good ? Colors.success : Colors.error }]} />
      </View>
    </View>
  );
}

const barStyles = StyleSheet.create({
  container: { marginBottom: Spacing.sm },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  label: { ...Typography.body, color: Colors.textSecondary },
  value: { ...Typography.body, fontWeight: '600' },
  track: { height: 8, backgroundColor: Colors.borderLight, borderRadius: Radius.full, overflow: 'hidden' },
  fill: { height: 8, borderRadius: Radius.full },
});

const STAGE_COLORS = { start: Colors.stageStart, mid_term: Colors.stageMid, final: Colors.stageFinal };

function ResultCard({ result }: { result: TestResult }) {
  const color = STAGE_COLORS[result.stage] || Colors.primary;
  return (
    <AppCard style={resultStyles.card}>
      <View style={[resultStyles.stageTag, { backgroundColor: color }]}>
        <Text style={resultStyles.stageText}>{result.stage_display.toUpperCase()}</Text>
      </View>
      <Text style={resultStyles.date}>{result.test_date}</Text>
      {result.pain_score !== null && <ScoreBar label="Pain Level" value={result.pain_score} max={10} inverted />}
      {result.mobility_score !== null && <ScoreBar label="Mobility" value={result.mobility_score} />}
      {result.strength_score !== null && <ScoreBar label="Strength" value={result.strength_score} />}
      {result.functional_score !== null && <ScoreBar label="Function" value={result.functional_score} />}
      {result.notes ? <Text style={resultStyles.notes}>{result.notes}</Text> : null}
    </AppCard>
  );
}

const resultStyles = StyleSheet.create({
  card: { marginBottom: Spacing.md },
  stageTag: { alignSelf: 'flex-start', borderRadius: Radius.sm, paddingHorizontal: Spacing.sm, paddingVertical: 3, marginBottom: Spacing.sm },
  stageText: { ...Typography.label, color: Colors.textOnPrimary },
  date: { ...Typography.body, color: Colors.textSecondary, marginBottom: Spacing.md },
  notes: { ...Typography.body, color: Colors.textSecondary, marginTop: Spacing.sm, fontStyle: 'italic' },
});

export function TestResultsScreen() {
  const { data: profile } = useQuery({
    queryKey: ['patient-profile'],
    queryFn: () => api.get('/patients/me/').then(r => r.data),
  });

  const { data: results } = useQuery({
    queryKey: ['test-results', profile?.id],
    queryFn: () => api.get(`/patients/${profile?.id}/results/`).then(r => r.data?.results || r.data),
    enabled: !!profile?.id,
  });

  const list: TestResult[] = results || [];
  const stageOrder = { start: 0, mid_term: 1, final: 2 };
  const sorted = [...list].sort((a, b) => (stageOrder[a.stage] ?? 0) - (stageOrder[b.stage] ?? 0));

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>My Results</Text>
      <Text style={styles.subtitle}>Progress assessments from your therapist</Text>

      {sorted.length === 0 ? (
        <AppCard style={styles.empty}>
          <Text style={styles.emptyText}>No test results yet</Text>
          <Text style={styles.emptySubtext}>Your therapist will add your start assessment</Text>
        </AppCard>
      ) : (
        sorted.map(r => <ResultCard key={r.id} result={r} />)
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.md, paddingTop: 60, paddingBottom: Spacing.xxl },
  title: { ...Typography.h2, color: Colors.text, marginBottom: 4 },
  subtitle: { ...Typography.body, color: Colors.textSecondary, marginBottom: Spacing.lg },
  empty: { alignItems: 'center', padding: Spacing.xl },
  emptyText: { ...Typography.h4, color: Colors.textMuted },
  emptySubtext: { ...Typography.body, color: Colors.textMuted, marginTop: 4, textAlign: 'center' },
});
