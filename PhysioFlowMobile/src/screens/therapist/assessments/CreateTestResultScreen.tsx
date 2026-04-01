import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
} from 'react-native';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { assessmentService } from '../../../services/assessmentService';
import { AppInput } from '../../../components/common/AppInput';
import { AppButton } from '../../../components/common/AppButton';
import { Colors, Typography, Spacing, Radius } from '../../../theme';

const STAGES = ['START', 'MID_TERM', 'FINAL'];

const STAGE_LABELS: Record<string, string> = {
  START: 'Start',
  MID_TERM: 'Mid-Term',
  FINAL: 'Final',
};

const STAGE_VARIANT: Record<string, string> = {
  START: Colors.primary,
  MID_TERM: Colors.warning,
  FINAL: Colors.success,
};

export function CreateTestResultScreen({ navigation, route }: any) {
  const { patientId } = route.params;
  const queryClient = useQueryClient();

  const [stage, setStage] = useState('START');
  const [testDate, setTestDate] = useState('');
  const [painScore, setPainScore] = useState('');
  const [mobilityScore, setMobilityScore] = useState('');
  const [strengthScore, setStrengthScore] = useState('');
  const [functionalScore, setFunctionalScore] = useState('');
  const [notes, setNotes] = useState('');

  const mutation = useMutation({
    mutationFn: () => {
      const data: any = {
        stage,
        test_date: testDate || undefined,
        notes: notes || undefined,
      };
      if (painScore) data.pain_score = Number(painScore);
      if (mobilityScore) data.mobility_score = Number(mobilityScore);
      if (strengthScore) data.strength_score = Number(strengthScore);
      if (functionalScore) data.functional_score = Number(functionalScore);
      return assessmentService.create(patientId, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['results', patientId] });
      navigation.goBack();
    },
  });

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Record Test Result</Text>
        <View style={{ width: 32 }} />
      </View>

      <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
        {/* Stage picker */}
        <Text style={styles.fieldLabel}>ASSESSMENT STAGE</Text>
        <View style={styles.stageRow}>
          {STAGES.map(s => (
            <TouchableOpacity
              key={s}
              style={[
                styles.stageBtn,
                stage === s && { backgroundColor: STAGE_VARIANT[s], borderColor: STAGE_VARIANT[s] },
              ]}
              onPress={() => setStage(s)}
            >
              <Text style={[styles.stageBtnText, stage === s && styles.stageBtnTextActive]}>
                {STAGE_LABELS[s]}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <AppInput
          label="Test Date (yyyy-mm-dd)"
          placeholder="2026-04-01"
          value={testDate}
          onChangeText={setTestDate}
        />

        <Text style={styles.sectionTitle}>Scores</Text>

        <ScoreInput
          label="Pain Score (0–10)"
          placeholder="0–10 (0 = no pain)"
          value={painScore}
          onChangeText={setPainScore}
        />
        <ScoreInput
          label="Mobility Score (0–100)"
          placeholder="0–100"
          value={mobilityScore}
          onChangeText={setMobilityScore}
        />
        <ScoreInput
          label="Strength Score (0–100)"
          placeholder="0–100"
          value={strengthScore}
          onChangeText={setStrengthScore}
        />
        <ScoreInput
          label="Functional Score (0–100)"
          placeholder="0–100"
          value={functionalScore}
          onChangeText={setFunctionalScore}
        />

        <AppInput
          label="Notes"
          placeholder="Additional observations..."
          value={notes}
          onChangeText={setNotes}
          multiline
          numberOfLines={4}
        />

        {mutation.isError && (
          <Text style={styles.errorText}>Failed to save result. Please try again.</Text>
        )}

        <AppButton
          title="Save Result"
          onPress={() => mutation.mutate()}
          loading={mutation.isPending}
          style={styles.submitBtn}
        />
      </ScrollView>
    </View>
  );
}

function ScoreInput({ label, placeholder, value, onChangeText }: any) {
  return (
    <AppInput
      label={label}
      placeholder={placeholder}
      value={value}
      onChangeText={onChangeText}
      keyboardType="numeric"
    />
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
  fieldLabel: { ...Typography.label, color: Colors.textSecondary, textTransform: 'uppercase', marginBottom: 6, fontSize: 11 },
  stageRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.md },
  stageBtn: {
    flex: 1, paddingVertical: 12, borderRadius: Radius.md,
    borderWidth: 1.5, borderColor: Colors.border, alignItems: 'center',
  },
  stageBtnText: { ...Typography.body, color: Colors.textSecondary, fontWeight: '600' },
  stageBtnTextActive: { color: Colors.textOnPrimary },
  sectionTitle: { ...Typography.h4, color: Colors.text, marginBottom: Spacing.sm, marginTop: Spacing.sm },
  errorText: { ...Typography.body, color: Colors.error, marginBottom: Spacing.md },
  submitBtn: { marginTop: Spacing.md },
});
