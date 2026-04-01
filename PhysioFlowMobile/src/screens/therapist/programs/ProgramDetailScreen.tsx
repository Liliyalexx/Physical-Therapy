import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { programService } from '../../../services/programService';
import { AppCard } from '../../../components/common/AppCard';
import { AppBadge } from '../../../components/common/AppBadge';
import { Colors, Typography, Spacing, Radius } from '../../../theme';

export function ProgramDetailScreen({ navigation, route }: any) {
  const { patientId, programId } = route.params;

  const { data: program, isLoading } = useQuery({
    queryKey: ['program', patientId, programId],
    queryFn: () => programService.get(patientId, String(programId)),
  });

  if (isLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  const items = program?.items || [];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.title} numberOfLines={1}>{program?.name}</Text>
        <View style={{ width: 32 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <AppCard style={styles.metaCard}>
          <View style={styles.metaRow}>
            <View style={styles.flex1}>
              <Text style={styles.programName}>{program?.name}</Text>
              {program?.notes ? (
                <Text style={styles.programNotes}>{program.notes}</Text>
              ) : null}
            </View>
            <AppBadge
              label={program?.program_type === 'home' ? 'Home' : 'Clinic'}
              variant={program?.program_type === 'home' ? 'accent' : 'primary'}
            />
          </View>
          <View style={styles.statsRow}>
            <StatChip label="Exercises" value={String(items.length)} />
            {program?.created_at && (
              <StatChip label="Created" value={program.created_at.split('T')[0]} />
            )}
          </View>
        </AppCard>

        <Text style={styles.sectionTitle}>Exercise List</Text>

        {items.length === 0 ? (
          <AppCard style={styles.emptyCard}>
            <Ionicons name="barbell-outline" size={40} color={Colors.textMuted} />
            <Text style={styles.emptyText}>No exercises in this program</Text>
          </AppCard>
        ) : (
          items.map((item: any, idx: number) => (
            <AppCard key={item.id ?? idx} style={styles.itemCard}>
              <View style={styles.itemRow}>
                <View style={styles.itemNum}>
                  <Text style={styles.itemNumText}>{idx + 1}</Text>
                </View>
                <View style={styles.flex1}>
                  <Text style={styles.itemName}>{item.exercise_name || item.exercise?.name || 'Exercise'}</Text>
                  <View style={styles.paramRow}>
                    {item.sets != null && <ParamPill label={`${item.sets} sets`} />}
                    {item.reps != null && <ParamPill label={`${item.reps} reps`} />}
                    {item.duration_seconds != null && <ParamPill label={`${item.duration_seconds}s`} />}
                  </View>
                </View>
                {item.completed != null && (
                  <Ionicons
                    name={item.completed ? 'checkmark-circle' : 'ellipse-outline'}
                    size={22}
                    color={item.completed ? Colors.success : Colors.textMuted}
                  />
                )}
              </View>
            </AppCard>
          ))
        )}
      </ScrollView>
    </View>
  );
}

function StatChip({ label, value }: { label: string; value: string }) {
  return (
    <View style={statStyles.chip}>
      <Text style={statStyles.value}>{value}</Text>
      <Text style={statStyles.label}>{label}</Text>
    </View>
  );
}

const statStyles = StyleSheet.create({
  chip: { alignItems: 'center', marginRight: Spacing.md },
  value: { ...Typography.h3, color: Colors.primary },
  label: { ...Typography.caption, color: Colors.textMuted },
});

function ParamPill({ label }: { label: string }) {
  return (
    <View style={pillStyles.pill}>
      <Text style={pillStyles.text}>{label}</Text>
    </View>
  );
}

const pillStyles = StyleSheet.create({
  pill: {
    backgroundColor: Colors.surfaceAlt, borderRadius: Radius.sm,
    paddingHorizontal: 8, paddingVertical: 3, marginRight: 4,
  },
  text: { ...Typography.caption, color: Colors.textSecondary },
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingTop: 60, paddingHorizontal: Spacing.md, paddingBottom: Spacing.md,
    backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  backBtn: { padding: 4 },
  title: { ...Typography.h3, color: Colors.text, flex: 1, marginHorizontal: Spacing.sm },
  content: { padding: Spacing.md, paddingBottom: Spacing.xxl },
  metaCard: { marginBottom: Spacing.md },
  metaRow: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.md, marginBottom: Spacing.md },
  flex1: { flex: 1 },
  programName: { ...Typography.h3, color: Colors.text },
  programNotes: { ...Typography.body, color: Colors.textSecondary, marginTop: 4 },
  statsRow: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: Colors.borderLight, paddingTop: Spacing.md },
  sectionTitle: { ...Typography.h4, color: Colors.text, marginBottom: Spacing.sm },
  emptyCard: { alignItems: 'center', gap: Spacing.md, padding: Spacing.xl },
  emptyText: { ...Typography.body, color: Colors.textMuted },
  itemCard: { marginBottom: Spacing.sm },
  itemRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  itemNum: {
    width: 30, height: 30, borderRadius: 15,
    backgroundColor: Colors.primaryLight, alignItems: 'center', justifyContent: 'center',
  },
  itemNumText: { ...Typography.body, color: Colors.textOnPrimary, fontWeight: '700' },
  itemName: { ...Typography.bodyLarge, color: Colors.text, fontWeight: '600' },
  paramRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 4 },
});
