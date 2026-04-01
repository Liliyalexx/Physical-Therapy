import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
} from 'react-native';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { exerciseService } from '../../../services/exerciseService';
import { AppInput } from '../../../components/common/AppInput';
import { AppButton } from '../../../components/common/AppButton';
import { Colors, Typography, Spacing, Radius } from '../../../theme';

const DIFFICULTIES = ['beginner', 'intermediate', 'advanced'];

export function CreateExerciseScreen({ navigation }: any) {
  const queryClient = useQueryClient();

  const [form, setForm] = useState({
    name: '',
    description: '',
    instructions: '',
    equipment: '',
    video_url: '',
    default_sets: '',
    default_reps: '',
    default_duration_seconds: '',
    difficulty: 'beginner',
  });

  const set = (field: keyof typeof form) => (value: string) =>
    setForm(prev => ({ ...prev, [field]: value }));

  const mutation = useMutation({
    mutationFn: () => {
      const data: any = { ...form };
      if (form.default_sets) data.default_sets = Number(form.default_sets);
      if (form.default_reps) data.default_reps = Number(form.default_reps);
      if (form.default_duration_seconds) data.default_duration_seconds = Number(form.default_duration_seconds);
      if (!data.video_url) delete data.video_url;
      if (!data.equipment) delete data.equipment;
      return exerciseService.create(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['exercises'] });
      navigation.goBack();
    },
  });

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Create Exercise</Text>
        <View style={{ width: 32 }} />
      </View>

      <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
        <AppInput label="Exercise Name" placeholder="e.g. Knee Extension" value={form.name} onChangeText={set('name')} />
        <AppInput label="Description" placeholder="Brief description..." value={form.description} onChangeText={set('description')} multiline numberOfLines={3} />
        <AppInput label="Instructions" placeholder="Step-by-step instructions..." value={form.instructions} onChangeText={set('instructions')} multiline numberOfLines={5} />
        <AppInput label="Equipment" placeholder="e.g. Resistance band" value={form.equipment} onChangeText={set('equipment')} />
        <AppInput label="Video URL" placeholder="https://..." value={form.video_url} onChangeText={set('video_url')} autoCapitalize="none" />

        <Text style={styles.sectionTitle}>Difficulty</Text>
        <View style={styles.diffRow}>
          {DIFFICULTIES.map(d => (
            <TouchableOpacity
              key={d}
              style={[styles.diffBtn, form.difficulty === d && styles.diffBtnActive]}
              onPress={() => setForm(prev => ({ ...prev, difficulty: d }))}
            >
              <Text style={[styles.diffBtnText, form.difficulty === d && styles.diffBtnTextActive]}>
                {d.charAt(0).toUpperCase() + d.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Default Parameters</Text>
        <AppInput label="Sets" placeholder="3" value={form.default_sets} onChangeText={set('default_sets')} keyboardType="numeric" />
        <AppInput label="Reps" placeholder="12" value={form.default_reps} onChangeText={set('default_reps')} keyboardType="numeric" />
        <AppInput label="Duration (seconds)" placeholder="30" value={form.default_duration_seconds} onChangeText={set('default_duration_seconds')} keyboardType="numeric" />

        {mutation.isError && (
          <Text style={styles.errorText}>Failed to create exercise. Please check the form.</Text>
        )}

        <AppButton
          title="Create Exercise"
          onPress={() => mutation.mutate()}
          loading={mutation.isPending}
          style={styles.submitBtn}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingTop: 60, paddingHorizontal: Spacing.md, paddingBottom: Spacing.md,
    backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  backBtn: { padding: 4 },
  title: { ...Typography.h3, color: Colors.text },
  form: { padding: Spacing.md, paddingBottom: Spacing.xxl },
  sectionTitle: { ...Typography.h4, color: Colors.text, marginTop: Spacing.sm, marginBottom: Spacing.sm },
  diffRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.md },
  diffBtn: {
    flex: 1, paddingVertical: 10, borderRadius: Radius.md,
    borderWidth: 1.5, borderColor: Colors.border, alignItems: 'center',
  },
  diffBtnActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  diffBtnText: { ...Typography.body, color: Colors.textSecondary },
  diffBtnTextActive: { color: Colors.textOnPrimary, fontWeight: '600' },
  errorText: { ...Typography.body, color: Colors.error, marginBottom: Spacing.md },
  submitBtn: { marginTop: Spacing.md },
});
