import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator,
} from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { programService } from '../../../services/programService';
import { patientService } from '../../../services/patientService';
import { AppCard } from '../../../components/common/AppCard';
import { AppBadge } from '../../../components/common/AppBadge';
import { Colors, Typography, Spacing, Radius } from '../../../theme';

export function PatientProgramDetailScreen({ navigation, route }: any) {
  const { patientId, programId } = route.params;
  const queryClient = useQueryClient();

  const { data: profile } = useQuery({
    queryKey: ['patient-me'],
    queryFn: patientService.myProfile,
    enabled: !patientId,
  });

  const pid = patientId ?? profile?.id;

  const { data: program, isLoading } = useQuery({
    queryKey: ['program', pid, programId],
    queryFn: () => programService.get(pid, String(programId)),
    enabled: !!pid,
  });

  const markComplete = useMutation({
    mutationFn: ({ itemId, completed }: { itemId: number; completed: boolean }) =>
      programService.completeItem(pid, String(programId), itemId, completed),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['program', pid, programId] });
    },
  });

  if (isLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={Colors.accent} />
      </View>
    );
  }

  const items = program?.items || [];
  const completedCount = items.filter((i: any) => i.completed).length;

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
              {program?.notes ? <Text style={styles.programNotes}>{program.notes}</Text> : null}
            </View>
            <AppBadge
              label={program?.program_type === 'home' ? 'Home' : 'Clinic'}
              variant={program?.program_type === 'home' ? 'accent' : 'primary'}
            />
          </View>
          <View style={styles.progressRow}>
            <Text style={styles.progressText}>{completedCount}/{items.length} completed</Text>
            <View style={styles.progressBar}>
              <View
                style={[
                  styles.progressFill,
                  { width: items.length > 0 ? `${(completedCount / items.length) * 100}%` as any : '0%' },
                ]}
              />
            </View>
          </View>
        </AppCard>

        <Text style={styles.sectionTitle}>Exercises</Text>
        {items.length === 0 ? (
          <AppCard style={styles.emptyCard}>
            <Text style={styles.emptyText}>No exercises in this program</Text>
          </AppCard>
        ) : (
          items.map((item: any, idx: number) => (
            <TouchableOpacity
              key={item.id ?? idx}
              onPress={() => markComplete.mutate({ itemId: item.id, completed: !item.completed })}
            >
              <AppCard style={[styles.itemCard, item.completed && styles.itemCompleted]}>
                <View style={styles.itemRow}>
                  <View style={[styles.checkbox, item.completed && styles.checkboxDone]}>
                    {item.completed && <Ionicons name="checkmark" size={14} color={Colors.textOnPrimary} />}
                  </View>
                  <View style={styles.flex1}>
                    <Text style={[styles.itemName, item.completed && styles.strikethrough]}>
                      {item.exercise_name || item.exercise_detail?.name || 'Exercise'}
                    </Text>
                    <Text style={styles.itemParams}>
                      {[
                        item.sets && `${item.sets} sets`,
                        item.reps && `${item.reps} reps`,
                        item.duration_seconds && `${item.duration_seconds}s`,
                      ].filter(Boolean).join(' · ')}
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => {
                      const exId = item.exercise?.id ?? item.exercise_detail?.id ?? item.exercise;
                      if (exId) navigation.navigate('ExerciseDetail', { exerciseId: exId });
                    }}
                    style={styles.infoBtn}
                  >
                    <Ionicons name="information-circle-outline" size={22} color={Colors.accent} />
                  </TouchableOpacity>
                </View>
              </AppCard>
            </TouchableOpacity>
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
  title: { ...Typography.h3, color: Colors.text, flex: 1, marginHorizontal: Spacing.sm },
  content: { padding: Spacing.md, paddingBottom: Spacing.xxl },
  metaCard: { marginBottom: Spacing.md },
  metaRow: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.md, marginBottom: Spacing.md },
  flex1: { flex: 1 },
  programName: { ...Typography.h3, color: Colors.text },
  programNotes: { ...Typography.body, color: Colors.textSecondary, marginTop: 4 },
  progressRow: { borderTopWidth: 1, borderTopColor: Colors.borderLight, paddingTop: Spacing.sm },
  progressText: { ...Typography.bodySmall, color: Colors.textSecondary, marginBottom: 6 },
  progressBar: { height: 8, backgroundColor: Colors.surfaceAlt, borderRadius: Radius.full, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: Colors.accent, borderRadius: Radius.full },
  sectionTitle: { ...Typography.h4, color: Colors.text, marginBottom: Spacing.sm },
  emptyCard: { alignItems: 'center', padding: Spacing.xl },
  emptyText: { ...Typography.body, color: Colors.textMuted },
  itemCard: { marginBottom: Spacing.sm },
  itemCompleted: { opacity: 0.7 },
  itemRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  checkbox: {
    width: 26, height: 26, borderRadius: 13,
    borderWidth: 2, borderColor: Colors.border,
    alignItems: 'center', justifyContent: 'center',
  },
  checkboxDone: { backgroundColor: Colors.success, borderColor: Colors.success },
  itemName: { ...Typography.bodyLarge, color: Colors.text, fontWeight: '600' },
  strikethrough: { textDecorationLine: 'line-through', color: Colors.textMuted },
  itemParams: { ...Typography.bodySmall, color: Colors.textSecondary, marginTop: 2 },
  infoBtn: { padding: 4 },
});
