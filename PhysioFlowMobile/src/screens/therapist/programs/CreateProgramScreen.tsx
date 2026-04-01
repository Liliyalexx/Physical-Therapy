import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, FlatList, Modal,
} from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { programService } from '../../../services/programService';
import { exerciseService } from '../../../services/exerciseService';
import { patientService } from '../../../services/patientService';
import { AppInput } from '../../../components/common/AppInput';
import { AppButton } from '../../../components/common/AppButton';
import { AppCard } from '../../../components/common/AppCard';
import { Colors, Typography, Spacing, Radius } from '../../../theme';

type ProgramType = 'appointment' | 'home';

interface ExerciseItem {
  exerciseId: string | number;
  name: string;
  sets: string;
  reps: string;
  duration_seconds: string;
}

export function CreateProgramScreen({ navigation, route }: any) {
  const { patientId: routePatientId, exerciseId: routeExerciseId } = route.params || {};
  const queryClient = useQueryClient();

  const [programName, setProgramName] = useState('');
  const [programType, setProgramType] = useState<ProgramType>('appointment');
  const [notes, setNotes] = useState('');
  const [exerciseItems, setExerciseItems] = useState<ExerciseItem[]>([]);
  const [exSearchVisible, setExSearchVisible] = useState(false);
  const [exSearch, setExSearch] = useState('');

  const { data: patients } = useQuery({
    queryKey: ['patients'],
    queryFn: () => patientService.list(),
    enabled: !routePatientId,
  });

  const [selectedPatientId, setSelectedPatientId] = useState<number | null>(routePatientId ?? null);
  const [patientPickerVisible, setPatientPickerVisible] = useState(false);

  const { data: exercises } = useQuery({
    queryKey: ['exercises', 'search', exSearch],
    queryFn: () => exerciseService.list(exSearch ? { search: exSearch } : undefined),
    enabled: exSearchVisible,
  });

  const patientList = patients?.results || patients || [];
  const exerciseList = exercises?.results || exercises || [];

  const selectedPatient = patientList.find((p: any) => p.id === selectedPatientId);

  const addExercise = (ex: any) => {
    if (exerciseItems.find(e => String(e.exerciseId) === String(ex.id))) return;
    setExerciseItems(prev => [
      ...prev,
      { exerciseId: ex.id, name: ex.name, sets: '3', reps: '12', duration_seconds: '' },
    ]);
    setExSearchVisible(false);
    setExSearch('');
  };

  const removeExercise = (id: string | number) =>
    setExerciseItems(prev => prev.filter(e => String(e.exerciseId) !== String(id)));

  const updateItem = (id: string | number, field: keyof ExerciseItem, value: string) =>
    setExerciseItems(prev =>
      prev.map(e => String(e.exerciseId) === String(id) ? { ...e, [field]: value } : e)
    );

  const mutation = useMutation({
    mutationFn: () => {
      if (!selectedPatientId) throw new Error('No patient selected');
      const items = exerciseItems.map(e => ({
        exercise: e.exerciseId,
        sets: Number(e.sets) || 3,
        reps: Number(e.reps) || 12,
        duration_seconds: e.duration_seconds ? Number(e.duration_seconds) : null,
      }));
      return programService.create(selectedPatientId, {
        name: programName,
        program_type: programType,
        notes,
        items,
      });
    },
    onSuccess: () => {
      if (selectedPatientId) {
        queryClient.invalidateQueries({ queryKey: ['programs', selectedPatientId] });
      }
      navigation.goBack();
    },
  });

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Create Program</Text>
        <View style={{ width: 32 }} />
      </View>

      <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
        {/* Patient picker */}
        {!routePatientId && (
          <>
            <Text style={styles.fieldLabel}>PATIENT</Text>
            <TouchableOpacity
              style={styles.pickerBtn}
              onPress={() => setPatientPickerVisible(true)}
            >
              <Text style={selectedPatientId ? styles.pickerSelected : styles.pickerPlaceholder}>
                {selectedPatient
                  ? `${selectedPatient.first_name} ${selectedPatient.last_name}`
                  : 'Select patient...'}
              </Text>
              <Ionicons name="chevron-down" size={18} color={Colors.textMuted} />
            </TouchableOpacity>
          </>
        )}

        <AppInput label="Program Name" placeholder="e.g. Post-Op Week 1" value={programName} onChangeText={setProgramName} />

        <Text style={styles.fieldLabel}>TYPE</Text>
        <View style={styles.typeRow}>
          {(['appointment', 'home'] as ProgramType[]).map(t => (
            <TouchableOpacity
              key={t}
              style={[styles.typeBtn, programType === t && styles.typeBtnActive]}
              onPress={() => setProgramType(t)}
            >
              <Ionicons
                name={t === 'appointment' ? 'business-outline' : 'home-outline'}
                size={16}
                color={programType === t ? Colors.textOnPrimary : Colors.textSecondary}
              />
              <Text style={[styles.typeBtnText, programType === t && styles.typeBtnTextActive]}>
                {t === 'appointment' ? 'Clinic' : 'Home'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <AppInput label="Notes" placeholder="Program instructions or notes..." value={notes} onChangeText={setNotes} multiline numberOfLines={3} />

        {/* Exercises */}
        <View style={styles.exHeader}>
          <Text style={styles.sectionTitle}>Exercises</Text>
          <TouchableOpacity style={styles.addExBtn} onPress={() => setExSearchVisible(true)}>
            <Ionicons name="add" size={18} color={Colors.textOnPrimary} />
            <Text style={styles.addExBtnText}>Add</Text>
          </TouchableOpacity>
        </View>

        {exerciseItems.length === 0 ? (
          <AppCard style={styles.emptyExCard}>
            <Text style={styles.emptyExText}>No exercises added yet</Text>
          </AppCard>
        ) : (
          exerciseItems.map(item => (
            <AppCard key={String(item.exerciseId)} style={styles.exCard}>
              <View style={styles.exCardHeader}>
                <Text style={styles.exName}>{item.name}</Text>
                <TouchableOpacity onPress={() => removeExercise(item.exerciseId)}>
                  <Ionicons name="close-circle" size={20} color={Colors.error} />
                </TouchableOpacity>
              </View>
              <View style={styles.exParams}>
                <View style={styles.exParamField}>
                  <Text style={styles.exParamLabel}>Sets</Text>
                  <TextInput
                    style={styles.exParamInput}
                    value={item.sets}
                    onChangeText={v => updateItem(item.exerciseId, 'sets', v)}
                    keyboardType="numeric"
                  />
                </View>
                <View style={styles.exParamField}>
                  <Text style={styles.exParamLabel}>Reps</Text>
                  <TextInput
                    style={styles.exParamInput}
                    value={item.reps}
                    onChangeText={v => updateItem(item.exerciseId, 'reps', v)}
                    keyboardType="numeric"
                  />
                </View>
                <View style={styles.exParamField}>
                  <Text style={styles.exParamLabel}>Secs</Text>
                  <TextInput
                    style={styles.exParamInput}
                    value={item.duration_seconds}
                    onChangeText={v => updateItem(item.exerciseId, 'duration_seconds', v)}
                    keyboardType="numeric"
                    placeholder="—"
                    placeholderTextColor={Colors.textMuted}
                  />
                </View>
              </View>
            </AppCard>
          ))
        )}

        {mutation.isError && (
          <Text style={styles.errorText}>Failed to create program. Please try again.</Text>
        )}

        <AppButton
          title="Save Program"
          onPress={() => mutation.mutate()}
          loading={mutation.isPending}
          disabled={!selectedPatientId || !programName}
          style={styles.submitBtn}
        />
      </ScrollView>

      {/* Patient picker modal */}
      <Modal visible={patientPickerVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Select Patient</Text>
            <FlatList
              data={patientList}
              keyExtractor={(item: any) => String(item.id)}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.modalItem}
                  onPress={() => {
                    setSelectedPatientId(item.id);
                    setPatientPickerVisible(false);
                  }}
                >
                  <Text style={styles.modalItemText}>{item.first_name} {item.last_name}</Text>
                  {selectedPatientId === item.id && (
                    <Ionicons name="checkmark" size={18} color={Colors.primary} />
                  )}
                </TouchableOpacity>
              )}
            />
            <AppButton title="Cancel" variant="ghost" onPress={() => setPatientPickerVisible(false)} />
          </View>
        </View>
      </Modal>

      {/* Exercise search modal */}
      <Modal visible={exSearchVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Add Exercise</Text>
            <View style={styles.searchRow}>
              <Ionicons name="search" size={16} color={Colors.textMuted} style={styles.searchIcon} />
              <TextInput
                style={styles.searchInput}
                value={exSearch}
                onChangeText={setExSearch}
                placeholder="Search exercises..."
                placeholderTextColor={Colors.textMuted}
                autoFocus
              />
            </View>
            <FlatList
              data={exerciseList}
              keyExtractor={(item: any) => String(item.id)}
              style={{ maxHeight: 300 }}
              renderItem={({ item }) => (
                <TouchableOpacity style={styles.modalItem} onPress={() => addExercise(item)}>
                  <Text style={styles.modalItemText}>{item.name}</Text>
                  <Ionicons name="add-circle-outline" size={20} color={Colors.primary} />
                </TouchableOpacity>
              )}
              ListEmptyComponent={
                <Text style={styles.modalEmpty}>
                  {exSearch ? 'No exercises found' : 'Type to search exercises'}
                </Text>
              }
            />
            <AppButton title="Cancel" variant="ghost" onPress={() => { setExSearchVisible(false); setExSearch(''); }} />
          </View>
        </View>
      </Modal>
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
  fieldLabel: { ...Typography.label, color: Colors.textSecondary, textTransform: 'uppercase', marginBottom: 6, fontSize: 11 },
  pickerBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: Colors.surface, borderRadius: Radius.md, borderWidth: 1.5, borderColor: Colors.border,
    paddingHorizontal: Spacing.md, paddingVertical: 14, marginBottom: Spacing.md,
  },
  pickerSelected: { ...Typography.bodyLarge, color: Colors.text },
  pickerPlaceholder: { ...Typography.bodyLarge, color: Colors.textMuted },
  typeRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.md },
  typeBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 6, paddingVertical: 12, borderRadius: Radius.md,
    borderWidth: 1.5, borderColor: Colors.border,
  },
  typeBtnActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  typeBtnText: { ...Typography.body, color: Colors.textSecondary },
  typeBtnTextActive: { color: Colors.textOnPrimary, fontWeight: '600' },
  sectionTitle: { ...Typography.h4, color: Colors.text },
  exHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: Spacing.sm },
  addExBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: Colors.primary, borderRadius: Radius.sm, paddingHorizontal: Spacing.sm, paddingVertical: 6,
  },
  addExBtnText: { ...Typography.caption, color: Colors.textOnPrimary, fontWeight: '600' },
  emptyExCard: { alignItems: 'center', marginBottom: Spacing.md },
  emptyExText: { ...Typography.body, color: Colors.textMuted },
  exCard: { marginBottom: Spacing.sm },
  exCardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: Spacing.sm },
  exName: { ...Typography.bodyLarge, color: Colors.text, fontWeight: '600', flex: 1 },
  exParams: { flexDirection: 'row', gap: Spacing.sm },
  exParamField: { flex: 1 },
  exParamLabel: { ...Typography.caption, color: Colors.textMuted, marginBottom: 4 },
  exParamInput: {
    ...Typography.body, color: Colors.text, backgroundColor: Colors.surfaceAlt,
    borderRadius: Radius.sm, borderWidth: 1, borderColor: Colors.border,
    paddingHorizontal: Spacing.sm, paddingVertical: 8, textAlign: 'center',
  },
  errorText: { ...Typography.body, color: Colors.error, marginBottom: Spacing.md },
  submitBtn: { marginTop: Spacing.md },
  modalOverlay: { flex: 1, backgroundColor: Colors.overlay, justifyContent: 'flex-end' },
  modalBox: {
    backgroundColor: Colors.surface, borderTopLeftRadius: Radius.xl, borderTopRightRadius: Radius.xl,
    padding: Spacing.lg, maxHeight: '80%',
  },
  modalTitle: { ...Typography.h3, color: Colors.text, marginBottom: Spacing.md },
  modalItem: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: Colors.borderLight,
  },
  modalItemText: { ...Typography.bodyLarge, color: Colors.text },
  modalEmpty: { ...Typography.body, color: Colors.textMuted, textAlign: 'center', padding: Spacing.lg },
  searchRow: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surfaceAlt,
    borderRadius: Radius.md, paddingHorizontal: Spacing.sm, marginBottom: Spacing.md,
    borderWidth: 1, borderColor: Colors.border,
  },
  searchIcon: { marginRight: 6 },
  searchInput: { flex: 1, ...Typography.body, color: Colors.text, paddingVertical: 10 },
});
