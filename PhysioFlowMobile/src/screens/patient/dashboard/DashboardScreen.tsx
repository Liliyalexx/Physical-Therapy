import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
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

export function PatientDashboardScreen() {
  const user = useSelector((s: RootState) => s.auth.user);

  const { data: profile, refetch: refetchProfile } = useQuery({
    queryKey: ['patient-profile'],
    queryFn: patientService.myProfile,
  });

  const { data: upcoming, refetch: refetchAppts } = useQuery({
    queryKey: ['patient-appointments'],
    queryFn: appointmentService.upcoming,
  });

  const nextAppt = upcoming?.[0];
  const [refreshing, setRefreshing] = React.useState(false);
  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([refetchProfile(), refetchAppts()]);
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
          <Text style={styles.greeting}>Welcome back,</Text>
          <Text style={styles.name}>{user?.first_name}</Text>
        </View>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{user?.first_name?.[0]}{user?.last_name?.[0]}</Text>
        </View>
      </View>

      {/* Balance Card */}
      <View style={styles.balanceCard}>
        <View>
          <Text style={styles.balanceLabel}>Sessions Remaining</Text>
          <Text style={styles.balanceNumber}>{profile?.remaining_sessions ?? 0}</Text>
        </View>
        <Ionicons name="card" size={40} color="rgba(255,255,255,0.4)" />
      </View>

      {/* Next Appointment */}
      {nextAppt && (
        <>
          <Text style={styles.sectionTitle}>Next Appointment</Text>
          <AppCard style={styles.apptCard}>
            <View style={styles.apptRow}>
              <View style={styles.apptIconWrap}>
                <Ionicons name="calendar" size={24} color={Colors.primary} />
              </View>
              <View style={styles.apptInfo}>
                <Text style={styles.apptDate}>
                  {format(new Date(nextAppt.scheduled_at), 'EEEE, MMMM d')}
                </Text>
                <Text style={styles.apptTime}>
                  {format(new Date(nextAppt.scheduled_at), 'HH:mm')} · {nextAppt.duration_minutes} min
                </Text>
              </View>
              <AppBadge label="Upcoming" variant="accent" size="sm" />
            </View>
          </AppCard>
        </>
      )}

      {/* Therapist Notes */}
      {profile?.therapist_notes ? (
        <>
          <Text style={styles.sectionTitle}>Therapist Note</Text>
          <AppCard>
            <View style={styles.noteRow}>
              <Ionicons name="document-text" size={20} color={Colors.accent} />
              <Text style={styles.noteText}>{profile.therapist_notes}</Text>
            </View>
          </AppCard>
        </>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.md, paddingTop: 60, paddingBottom: Spacing.xxl },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.lg },
  greeting: { ...Typography.body, color: Colors.textSecondary },
  name: { ...Typography.h2, color: Colors.text },
  avatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: Colors.accent, alignItems: 'center', justifyContent: 'center' },
  avatarText: { ...Typography.h4, color: Colors.textOnPrimary },
  balanceCard: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: Colors.primary, borderRadius: Radius.lg, padding: Spacing.lg, marginBottom: Spacing.lg,
  },
  balanceLabel: { ...Typography.body, color: 'rgba(255,255,255,0.8)' },
  balanceNumber: { ...Typography.h1, color: Colors.textOnPrimary },
  sectionTitle: { ...Typography.h3, color: Colors.text, marginBottom: Spacing.sm, marginTop: Spacing.md },
  apptCard: {},
  apptRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  apptIconWrap: { width: 48, height: 48, borderRadius: 12, backgroundColor: Colors.infoLight, alignItems: 'center', justifyContent: 'center' },
  apptInfo: { flex: 1 },
  apptDate: { ...Typography.bodyLarge, color: Colors.text, fontWeight: '600' },
  apptTime: { ...Typography.body, color: Colors.textSecondary },
  noteRow: { flexDirection: 'row', gap: Spacing.sm, alignItems: 'flex-start' },
  noteText: { ...Typography.body, color: Colors.text, flex: 1, lineHeight: 22 },
});
