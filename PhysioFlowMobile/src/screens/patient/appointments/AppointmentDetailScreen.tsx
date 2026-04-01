import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { appointmentService } from '../../../services/appointmentService';
import { AppCard } from '../../../components/common/AppCard';
import { AppBadge } from '../../../components/common/AppBadge';
import { Colors, Typography, Spacing } from '../../../theme';
import { format } from 'date-fns';

const STATUS_VARIANT: any = {
  scheduled: 'accent', completed: 'success', cancelled: 'error', no_show: 'warning',
};

export function PatientAppointmentDetailScreen({ navigation, route }: any) {
  const { appointmentId } = route.params;

  const { data: appt, isLoading } = useQuery({
    queryKey: ['appointment', appointmentId],
    queryFn: () => appointmentService.get(String(appointmentId)),
  });

  if (isLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={Colors.accent} />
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
        <AppCard style={styles.infoCard}>
          <View style={styles.statusRow}>
            <AppBadge
              label={appt?.status || 'unknown'}
              variant={STATUS_VARIANT[appt?.status] || 'neutral'}
            />
          </View>

          <DetailRow icon="calendar-outline" label="Date" value={scheduledDate ? format(scheduledDate, 'MMMM d, yyyy') : '—'} />
          <DetailRow icon="time-outline" label="Time" value={scheduledDate ? format(scheduledDate, 'HH:mm') : '—'} />
          <DetailRow icon="hourglass-outline" label="Duration" value={appt?.duration_minutes ? `${appt.duration_minutes} minutes` : '—'} />
          {appt?.location && <DetailRow icon="location-outline" label="Location" value={appt.location} />}
        </AppCard>

        {appt?.session_notes ? (
          <AppCard style={styles.notesCard}>
            <Text style={styles.notesTitle}>Session Notes</Text>
            <Text style={styles.notesText}>{appt.session_notes}</Text>
          </AppCard>
        ) : null}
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
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: Colors.borderLight },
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
  statusRow: { marginBottom: Spacing.md },
  notesCard: { marginBottom: Spacing.md },
  notesTitle: { ...Typography.h4, color: Colors.text, marginBottom: Spacing.sm },
  notesText: { ...Typography.body, color: Colors.textSecondary, lineHeight: 22 },
});
