import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { RootState } from '../../../store';
import { appointmentService } from '../../../services/appointmentService';
import { patientService } from '../../../services/patientService';
import { AppCard } from '../../../components/common/AppCard';
import { AppBadge } from '../../../components/common/AppBadge';
import { Colors, Typography, Spacing, Radius } from '../../../theme';
import { format } from 'date-fns';

export function TherapistDashboardScreen() {
  const user = useSelector((s: RootState) => s.auth.user);

  const { data: upcoming, isLoading: loadingAppts, refetch: refetchAppts } = useQuery({
    queryKey: ['appointments', 'upcoming'],
    queryFn: appointmentService.upcoming,
  });

  const { data: patients, isLoading: loadingPatients } = useQuery({
    queryKey: ['patients'],
    queryFn: () => patientService.list(),
  });

  const [refreshing, setRefreshing] = React.useState(false);
  const onRefresh = async () => {
    setRefreshing(true);
    await refetchAppts();
    setRefreshing(false);
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.accent} />}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Good morning,</Text>
          <Text style={styles.name}>Dr. {user?.last_name}</Text>
        </View>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{user?.first_name?.[0]}{user?.last_name?.[0]}</Text>
        </View>
      </View>

      {/* Stats Row */}
      <View style={styles.statsRow}>
        <View style={[styles.statCard, { backgroundColor: Colors.primary }]}>
          <Text style={styles.statNumber}>{patients?.count ?? 0}</Text>
          <Text style={styles.statLabel}>Patients</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: Colors.accent }]}>
          <Text style={styles.statNumber}>{upcoming?.length ?? 0}</Text>
          <Text style={styles.statLabel}>Upcoming</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: Colors.success }]}>
          <Text style={styles.statNumber}>0</Text>
          <Text style={styles.statLabel}>Unread</Text>
        </View>
      </View>

      {/* Upcoming Appointments */}
      <Text style={styles.sectionTitle}>Upcoming Appointments</Text>
      {upcoming?.length === 0 && (
        <AppCard style={styles.emptyCard}>
          <Text style={styles.emptyText}>No upcoming appointments</Text>
        </AppCard>
      )}
      {upcoming?.map((appt: any) => (
        <AppCard key={appt.id} style={styles.apptCard}>
          <View style={styles.apptRow}>
            <View style={styles.apptTime}>
              <Text style={styles.apptTimeText}>
                {format(new Date(appt.scheduled_at), 'HH:mm')}
              </Text>
              <Text style={styles.apptDateText}>
                {format(new Date(appt.scheduled_at), 'MMM d')}
              </Text>
            </View>
            <View style={styles.apptInfo}>
              <Text style={styles.apptPatient}>{appt.patient_name}</Text>
              <Text style={styles.apptDuration}>{appt.duration_minutes} min session</Text>
            </View>
            <AppBadge label={appt.status} variant="accent" size="sm" />
          </View>
        </AppCard>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.md, paddingTop: 60, paddingBottom: Spacing.xxl },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.lg },
  greeting: { ...Typography.body, color: Colors.textSecondary },
  name: { ...Typography.h2, color: Colors.text },
  avatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center' },
  avatarText: { ...Typography.h4, color: Colors.textOnPrimary },
  statsRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.lg },
  statCard: { flex: 1, borderRadius: Radius.md, padding: Spacing.md, alignItems: 'center' },
  statNumber: { ...Typography.h2, color: Colors.textOnPrimary },
  statLabel: { ...Typography.caption, color: 'rgba(255,255,255,0.8)', marginTop: 2 },
  sectionTitle: { ...Typography.h3, color: Colors.text, marginBottom: Spacing.sm },
  emptyCard: { alignItems: 'center', padding: Spacing.xl },
  emptyText: { ...Typography.body, color: Colors.textMuted },
  apptCard: { marginBottom: Spacing.sm },
  apptRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  apptTime: { alignItems: 'center', width: 50 },
  apptTimeText: { ...Typography.h4, color: Colors.primary },
  apptDateText: { ...Typography.caption, color: Colors.textSecondary },
  apptInfo: { flex: 1 },
  apptPatient: { ...Typography.bodyLarge, color: Colors.text, fontWeight: '600' },
  apptDuration: { ...Typography.bodySmall, color: Colors.textSecondary },
});
