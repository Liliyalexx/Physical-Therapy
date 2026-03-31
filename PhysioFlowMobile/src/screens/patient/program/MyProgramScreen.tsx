import React, { useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, ScrollView,
} from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../../services/api';
import { patientService } from '../../../services/patientService';
import { AppCard } from '../../../components/common/AppCard';
import { AppBadge } from '../../../components/common/AppBadge';
import { Colors, Typography, Spacing, Radius } from '../../../theme';

type ProgramType = 'appointment' | 'home';

export function MyProgramScreen() {
  const [activeTab, setActiveTab] = useState<ProgramType>('home');
  const queryClient = useQueryClient();

  const { data: profile } = useQuery({
    queryKey: ['patient-profile'],
    queryFn: patientService.myProfile,
  });

  const { data: programs } = useQuery({
    queryKey: ['programs', profile?.id, activeTab],
    queryFn: () => api.get(`/patients/${profile?.id}/programs/?program_type=${activeTab}`).then(r => r.data?.results || r.data),
    enabled: !!profile?.id,
  });

  const markComplete = useMutation({
    mutationFn: ({ patientId, progId, itemId, completed }: any) =>
      api.patch(`/patients/${patientId}/programs/${progId}/items/${itemId}/`, { completed }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['programs'] }),
  });

  const list = programs || [];

  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Program</Text>

      {/* Tabs */}
      <View style={styles.tabs}>
        {(['home', 'appointment'] as ProgramType[]).map(tab => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === tab && styles.tabActive]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
              {tab === 'home' ? 'Home Exercises' : 'Appointment'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={list}
        keyExtractor={(item: any) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item: program }: { item: any }) => (
          <View>
            <Text style={styles.programDate}>{program.assigned_date}</Text>
            {program.notes ? <Text style={styles.programNotes}>{program.notes}</Text> : null}
            {program.items?.map((item: any) => (
              <TouchableOpacity
                key={item.id}
                onPress={() => markComplete.mutate({
                  patientId: profile?.id,
                  progId: program.id,
                  itemId: item.id,
                  completed: !item.completed,
                })}
              >
                <AppCard style={[styles.exerciseCard, item.completed && styles.exerciseCompleted]}>
                  <View style={styles.exerciseRow}>
                    <View style={[styles.checkbox, item.completed && styles.checkboxDone]}>
                      {item.completed && <Ionicons name="checkmark" size={14} color={Colors.textOnPrimary} />}
                    </View>
                    <View style={styles.exerciseInfo}>
                      <Text style={[styles.exerciseName, item.completed && styles.strikethrough]}>
                        {item.exercise_detail?.name}
                      </Text>
                      <Text style={styles.exerciseParams}>
                        {[item.sets && `${item.sets} sets`, item.reps && `${item.reps} reps`, item.duration_seconds && `${item.duration_seconds}s`].filter(Boolean).join(' · ')}
                      </Text>
                    </View>
                    <AppBadge label={item.exercise_detail?.difficulty || 'beginner'} variant="accent" size="sm" />
                  </View>
                  {item.notes ? <Text style={styles.itemNotes}>{item.notes}</Text> : null}
                </AppCard>
              </TouchableOpacity>
            ))}
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="barbell-outline" size={48} color={Colors.textMuted} />
            <Text style={styles.emptyText}>No exercises assigned</Text>
            <Text style={styles.emptySubtext}>Your therapist will assign exercises here</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  title: { ...Typography.h2, color: Colors.text, padding: Spacing.md, paddingTop: 60, paddingBottom: 0 },
  tabs: { flexDirection: 'row', padding: Spacing.md, gap: Spacing.sm },
  tab: { flex: 1, paddingVertical: 10, borderRadius: Radius.md, alignItems: 'center', backgroundColor: Colors.surfaceAlt, borderWidth: 1.5, borderColor: Colors.border },
  tabActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  tabText: { ...Typography.button, color: Colors.textSecondary },
  tabTextActive: { color: Colors.textOnPrimary },
  list: { padding: Spacing.md, paddingTop: 0, paddingBottom: Spacing.xxl },
  programDate: { ...Typography.bodySmall, color: Colors.textMuted, marginBottom: 4, marginTop: Spacing.sm },
  programNotes: { ...Typography.body, color: Colors.textSecondary, marginBottom: Spacing.sm, fontStyle: 'italic' },
  exerciseCard: { marginBottom: Spacing.sm },
  exerciseCompleted: { opacity: 0.7 },
  exerciseRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  checkbox: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: Colors.border, alignItems: 'center', justifyContent: 'center' },
  checkboxDone: { backgroundColor: Colors.success, borderColor: Colors.success },
  exerciseInfo: { flex: 1 },
  exerciseName: { ...Typography.bodyLarge, color: Colors.text, fontWeight: '600' },
  strikethrough: { textDecorationLine: 'line-through', color: Colors.textMuted },
  exerciseParams: { ...Typography.bodySmall, color: Colors.textSecondary, marginTop: 2 },
  itemNotes: { ...Typography.bodySmall, color: Colors.textSecondary, marginTop: Spacing.sm },
  empty: { alignItems: 'center', paddingTop: Spacing.xxl },
  emptyText: { ...Typography.h4, color: Colors.textMuted, marginTop: Spacing.md },
  emptySubtext: { ...Typography.body, color: Colors.textMuted, marginTop: 4, textAlign: 'center' },
});
