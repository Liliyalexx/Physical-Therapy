import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, ActivityIndicator,
} from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { appointmentService } from '../../../services/appointmentService';
import { AppCard } from '../../../components/common/AppCard';
import { AppBadge } from '../../../components/common/AppBadge';
import { AppButton } from '../../../components/common/AppButton';
import { Colors, Typography, Spacing, Radius } from '../../../theme';
import { format } from 'date-fns';

const STATUS_VARIANT: any = {
  scheduled: 'accent', completed: 'success', cancelled: 'error', no_show: 'warning',
};

export function AppointmentDetailScreen({ navigation, route }: any) {
  const { appointmentId } = route.params;
  const queryClient = useQueryClient();
  const [sessionNotes, setSessionNotes] = useState('');
  const [notesEdited, setNotesEdited] = useState(false);

  const { data: appt, isLoading } = useQuery({
    queryKey: ['appointment', appointmentId],
    queryFn: () => appointmentService.get(String(appointmentId)),
  });

  useEffect(() => {
    if (appt && !notesEdited) {
      setSessionNotes((appt as any).session_notes || '');
    }
  }, [appt]);

  const updateMutation = useMutation({
    mutationFn: (data: any) => appointmentService.update(String(appointmentId), data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointment', appointmentId] });
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
    },
  });

  const handleStatus = (status: string) => {
    updateMutation.mutate({ status });
  };

  const handleSaveNotes = () => {
    updateMutation.mutate({ session_notes: sessionNotes });
    setNotesEdited(false);
  };

  if (isLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  const scheduledDate = appt?.scheduled_at ? new Date(appt.scheduled_at) : null;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Appointment</Text>
        <View style={{ width: 32 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Main info */}
        <AppCard style={styles.infoCard}>
          <View style={styles.statusRow}>
            <Text style={styles.patientName}>{appt?.patient_name || 'Patient'}</Text>
            <AppBadge
              label={appt?.status || 'unknown'}
              variant={STATUS_VARIANT[appt?.status] || 'neutral'}
            />
          </View>

          <View style={styles.detailsGrid}>
            <DetailRow icon="calendar-outline" label="Date" value={scheduledDate ? format(scheduledDate, 'MMMM d, yyyy') : '—'} />
            <DetailRow icon="time-outline" label="Time" value={scheduledDate ? format(scheduledDate, 'HH:mm') : '—'} />
            <DetailRow icon="hourglass-outline" label="Duration" value={appt?.duration_minutes ? `${appt.duration_minutes} minutes` : '—'} />
            {appt?.location && <DetailRow icon="location-outline" label="Location" value={appt.location} />}
          </View>
        </AppCard>

        {/* Session Notes */}
        <AppCard style={styles.notesCard}>
          <Text style={styles.sectionTitle}>Session Notes</Text>
          <TextInput
            style={styles.notesInput}
            value={sessionNotes}
            onChangeText={v => { setSessionNotes(v); setNotesEdited(true); }}
            multiline
            placeholder="Add session notes..."
            placeholderTextColor={Colors.textMuted}
          />
          <AppButton
            title="Save Notes"
            variant={notesEdited ? 'primary' : 'outline'}
            onPress={handleSaveNotes}
            loading={updateMutation.isPending}
            style={styles.saveNoteBtn}
          />
        </AppCard>

        {/* Status Actions */}
        {appt?.status === 'scheduled' && (
          <AppCard style={styles.actionsCard}>
            <Text style={styles.sectionTitle}>Actions</Text>
            <View style={styles.actionBtns}>
              <AppButton
                title="Mark Completed"
                variant="secondary"
                onPress={() => handleStatus('completed')}
                loading={updateMutation.isPending}
                style={styles.actionBtn}
              />
              <AppButton
                title="Cancel"
                variant="danger"
                onPress={() => handleStatus('cancelled')}
                loading={updateMutation.isPending}
                style={styles.actionBtn}
              />
            </View>
            <AppButton
              title="Mark No Show"
              variant="outline"
              onPress={() => handleStatus('no_show')}
              loading={updateMutation.isPending}
              style={styles.noShowBtn}
            />
          </AppCard>
        )}
      </ScrollView>
    </View>
  );
}

function DetailRow({ icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <View style={detailStyles.row}>
      <Ionicons name={icon} size={18} color={Colors.textSecondary} style={detailStyles.icon} />
      <Text style={detailStyles.label}>{label}</Text>
      <Text style={detailStyles.value}>{value}</Text>
    </View>
  );
}

const detailStyles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: Colors.borderLight },
  icon: { marginRight: 8 },
  label: { ...Typography.bodySmall, color: Colors.textSecondary, width: 80 },
  value: { ...Typography.body, color: Colors.text, flex: 1 },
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
  title: { ...Typography.h3, color: Colors.text },
  content: { padding: Spacing.md, paddingBottom: Spacing.xxl },
  infoCard: { marginBottom: Spacing.md },
  statusRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.md },
  patientName: { ...Typography.h3, color: Colors.text },
  detailsGrid: {},
  notesCard: { marginBottom: Spacing.md },
  sectionTitle: { ...Typography.h4, color: Colors.text, marginBottom: Spacing.md },
  notesInput: {
    ...Typography.body, color: Colors.text, backgroundColor: Colors.surfaceAlt,
    borderRadius: Radius.md, borderWidth: 1, borderColor: Colors.border,
    padding: Spacing.md, minHeight: 120, textAlignVertical: 'top',
    marginBottom: Spacing.sm,
  },
  saveNoteBtn: {},
  actionsCard: { marginBottom: Spacing.md },
  actionBtns: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.sm },
  actionBtn: { flex: 1 },
  noShowBtn: {},
});
