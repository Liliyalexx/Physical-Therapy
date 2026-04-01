import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, FlatList, Modal, TextInput,
} from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { appointmentService } from '../../../services/appointmentService';
import { patientService } from '../../../services/patientService';
import { AppInput } from '../../../components/common/AppInput';
import { AppButton } from '../../../components/common/AppButton';
import { Colors, Typography, Spacing, Radius } from '../../../theme';

export function CreateAppointmentScreen({ navigation, route }: any) {
  const { patientId: routePatientId } = route.params || {};
  const queryClient = useQueryClient();

  const [selectedPatientId, setSelectedPatientId] = useState<number | null>(routePatientId ?? null);
  const [patientPickerVisible, setPatientPickerVisible] = useState(false);
  const [patientSearch, setPatientSearch] = useState('');

  const [scheduledAt, setScheduledAt] = useState('');
  const [durationMinutes, setDurationMinutes] = useState('60');
  const [location, setLocation] = useState('');

  const { data: patients } = useQuery({
    queryKey: ['patients', patientSearch],
    queryFn: () => patientService.list(patientSearch ? { search: patientSearch } : undefined),
    enabled: !routePatientId,
  });

  const { data: preloadedPatient } = useQuery({
    queryKey: ['patient', routePatientId],
    queryFn: () => patientService.get(routePatientId),
    enabled: !!routePatientId,
  });

  const patientList = patients?.results || patients || [];

  const selectedPatient = routePatientId
    ? preloadedPatient
    : patientList.find((p: any) => p.id === selectedPatientId);

  const mutation = useMutation({
    mutationFn: () => {
      if (!selectedPatientId) throw new Error('No patient selected');
      return appointmentService.create({
        patient: selectedPatientId,
        scheduled_at: scheduledAt,
        duration_minutes: Number(durationMinutes) || 60,
        location: location || undefined,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      navigation.goBack();
    },
  });

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Create Appointment</Text>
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

        {routePatientId && selectedPatient && (
          <View style={styles.patientChip}>
            <Ionicons name="person" size={16} color={Colors.primary} />
            <Text style={styles.patientChipText}>
              {selectedPatient.first_name} {selectedPatient.last_name}
            </Text>
          </View>
        )}

        <AppInput
          label="Date & Time (yyyy-mm-dd HH:MM)"
          placeholder="2026-04-15 09:00"
          value={scheduledAt}
          onChangeText={setScheduledAt}
        />

        <AppInput
          label="Duration (minutes)"
          placeholder="60"
          value={durationMinutes}
          onChangeText={setDurationMinutes}
          keyboardType="numeric"
        />

        <AppInput
          label="Location"
          placeholder="Clinic Room 3 (optional)"
          value={location}
          onChangeText={setLocation}
        />

        {mutation.isError && (
          <Text style={styles.errorText}>Failed to create appointment. Please try again.</Text>
        )}

        <AppButton
          title="Create Appointment"
          onPress={() => mutation.mutate()}
          loading={mutation.isPending}
          disabled={!selectedPatientId || !scheduledAt}
          style={styles.submitBtn}
        />
      </ScrollView>

      {/* Patient picker modal */}
      <Modal visible={patientPickerVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Select Patient</Text>
            <View style={styles.searchRow}>
              <Ionicons name="search" size={16} color={Colors.textMuted} style={styles.searchIcon} />
              <TextInput
                style={styles.searchInput}
                value={patientSearch}
                onChangeText={setPatientSearch}
                placeholder="Search..."
                placeholderTextColor={Colors.textMuted}
              />
            </View>
            <FlatList
              data={patientList}
              keyExtractor={(item: any) => String(item.id)}
              style={{ maxHeight: 320 }}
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
              ListEmptyComponent={
                <Text style={styles.emptyText}>No patients found</Text>
              }
            />
            <AppButton title="Cancel" variant="ghost" onPress={() => setPatientPickerVisible(false)} />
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
  patientChip: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: Colors.infoLight, borderRadius: Radius.md, padding: Spacing.md, marginBottom: Spacing.md,
  },
  patientChipText: { ...Typography.bodyLarge, color: Colors.primary, fontWeight: '600' },
  errorText: { ...Typography.body, color: Colors.error, marginBottom: Spacing.md },
  submitBtn: { marginTop: Spacing.md },
  modalOverlay: { flex: 1, backgroundColor: Colors.overlay, justifyContent: 'flex-end' },
  modalBox: {
    backgroundColor: Colors.surface, borderTopLeftRadius: Radius.xl, borderTopRightRadius: Radius.xl,
    padding: Spacing.lg, maxHeight: '80%',
  },
  modalTitle: { ...Typography.h3, color: Colors.text, marginBottom: Spacing.md },
  searchRow: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surfaceAlt,
    borderRadius: Radius.md, paddingHorizontal: Spacing.sm, marginBottom: Spacing.md,
    borderWidth: 1, borderColor: Colors.border,
  },
  searchIcon: { marginRight: 6 },
  searchInput: { flex: 1, ...Typography.body, color: Colors.text, paddingVertical: 10 },
  modalItem: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: Colors.borderLight,
  },
  modalItemText: { ...Typography.bodyLarge, color: Colors.text },
  emptyText: { ...Typography.body, color: Colors.textMuted, textAlign: 'center', padding: Spacing.lg },
});
