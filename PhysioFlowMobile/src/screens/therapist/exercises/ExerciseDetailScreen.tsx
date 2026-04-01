import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking, ActivityIndicator,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { exerciseService } from '../../../services/exerciseService';
import { AppCard } from '../../../components/common/AppCard';
import { AppBadge } from '../../../components/common/AppBadge';
import { AppButton } from '../../../components/common/AppButton';
import { Colors, Typography, Spacing, Radius } from '../../../theme';

const DIFFICULTY_VARIANT: any = {
  beginner: 'success',
  intermediate: 'warning',
  advanced: 'error',
};

export function ExerciseDetailScreen({ navigation, route }: any) {
  const { exerciseId } = route.params;

  const { data: exercise, isLoading } = useQuery({
    queryKey: ['exercise', exerciseId],
    queryFn: () => exerciseService.get(String(exerciseId)),
  });

  if (isLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.title} numberOfLines={1}>{exercise?.name}</Text>
        <View style={{ width: 32 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Meta */}
        <AppCard style={styles.metaCard}>
          <Text style={styles.exerciseName}>{exercise?.name}</Text>
          <View style={styles.badgeRow}>
            {exercise?.difficulty && (
              <AppBadge
                label={exercise.difficulty}
                variant={DIFFICULTY_VARIANT[exercise.difficulty] || 'neutral'}
                size="sm"
              />
            )}
            {exercise?.category_name && (
              <AppBadge label={exercise.category_name} variant="accent" size="sm" />
            )}
          </View>
        </AppCard>

        {/* Description */}
        {exercise?.description ? (
          <AppCard style={styles.section}>
            <Text style={styles.sectionTitle}>Description</Text>
            <Text style={styles.bodyText}>{exercise.description}</Text>
          </AppCard>
        ) : null}

        {/* Instructions */}
        {exercise?.instructions ? (
          <AppCard style={styles.section}>
            <Text style={styles.sectionTitle}>Instructions</Text>
            <Text style={styles.bodyText}>{exercise.instructions}</Text>
          </AppCard>
        ) : null}

        {/* Sets / Reps / Duration */}
        {(exercise?.default_sets || exercise?.default_reps || exercise?.default_duration_seconds) ? (
          <AppCard style={styles.section}>
            <Text style={styles.sectionTitle}>Default Parameters</Text>
            <View style={styles.paramsRow}>
              {exercise.default_sets != null && (
                <ParamChip label="Sets" value={String(exercise.default_sets)} />
              )}
              {exercise.default_reps != null && (
                <ParamChip label="Reps" value={String(exercise.default_reps)} />
              )}
              {exercise.default_duration_seconds != null && (
                <ParamChip label="Duration" value={`${exercise.default_duration_seconds}s`} />
              )}
            </View>
          </AppCard>
        ) : null}

        {/* Equipment */}
        {exercise?.equipment ? (
          <AppCard style={styles.section}>
            <Text style={styles.sectionTitle}>Equipment</Text>
            <Text style={styles.bodyText}>{exercise.equipment}</Text>
          </AppCard>
        ) : null}

        {/* Video */}
        {exercise?.video_url ? (
          <AppCard style={styles.section}>
            <Text style={styles.sectionTitle}>Video</Text>
            <TouchableOpacity
              style={styles.videoLink}
              onPress={() => Linking.openURL(exercise.video_url)}
            >
              <Ionicons name="play-circle-outline" size={24} color={Colors.accent} />
              <Text style={styles.videoLinkText}>Watch Exercise Video</Text>
              <Ionicons name="open-outline" size={16} color={Colors.accent} />
            </TouchableOpacity>
          </AppCard>
        ) : null}

        <AppButton
          title="Add to Program"
          onPress={() => navigation.navigate('CreateProgram', { exerciseId })}
          style={styles.addBtn}
        />
      </ScrollView>
    </View>
  );
}

function ParamChip({ label, value }: { label: string; value: string }) {
  return (
    <View style={paramStyles.chip}>
      <Text style={paramStyles.val}>{value}</Text>
      <Text style={paramStyles.lbl}>{label}</Text>
    </View>
  );
}

const paramStyles = StyleSheet.create({
  chip: {
    flex: 1, alignItems: 'center', padding: Spacing.sm,
    backgroundColor: Colors.surfaceAlt, borderRadius: Radius.md,
  },
  val: { ...Typography.h3, color: Colors.primary },
  lbl: { ...Typography.caption, color: Colors.textMuted, marginTop: 2 },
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
  exerciseName: { ...Typography.h2, color: Colors.text, marginBottom: Spacing.sm },
  badgeRow: { flexDirection: 'row', gap: Spacing.sm, flexWrap: 'wrap' },
  section: { marginBottom: Spacing.md },
  sectionTitle: { ...Typography.h4, color: Colors.text, marginBottom: Spacing.sm },
  bodyText: { ...Typography.body, color: Colors.textSecondary, lineHeight: 22 },
  paramsRow: { flexDirection: 'row', gap: Spacing.sm },
  videoLink: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    padding: Spacing.md, backgroundColor: Colors.infoLight, borderRadius: Radius.md,
  },
  videoLinkText: { ...Typography.bodyLarge, color: Colors.accent, flex: 1 },
  addBtn: { marginTop: Spacing.sm },
});
