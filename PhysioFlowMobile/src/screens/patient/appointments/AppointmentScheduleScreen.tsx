import React from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { appointmentService } from '../../../services/appointmentService';
import { AppCard } from '../../../components/common/AppCard';
import { AppBadge } from '../../../components/common/AppBadge';
import { Colors, Typography, Spacing } from '../../../theme';
import { format } from 'date-fns';

export function AppointmentScheduleScreen() {
  const { data: appointments, isLoading, refetch } = useQuery({
    queryKey: ['patient-appointments-all'],
    queryFn: () => appointmentService.list(),
  });

  const list = appointments?.results || appointments || [];

  const statusVariant: any = {
    scheduled: 'accent', completed: 'success', cancelled: 'error', no_show: 'warning',
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My Schedule</Text>
        <Text style={styles.subtitle}>{list.length} appointment{list.length !== 1 ? 's' : ''}</Text>
      </View>

      <FlatList
        data={list}
        keyExtractor={(item: any) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={refetch} tintColor={Colors.accent} />}
        renderItem={({ item }) => (
          <AppCard style={styles.apptCard}>
            <View style={styles.row}>
              <View style={styles.dateBox}>
                <Text style={styles.dateDay}>{format(new Date(item.scheduled_at), 'd')}</Text>
                <Text style={styles.dateMon}>{format(new Date(item.scheduled_at), 'MMM')}</Text>
              </View>
              <View style={styles.info}>
                <Text style={styles.time}>{format(new Date(item.scheduled_at), 'HH:mm')} · {item.duration_minutes} min</Text>
                {item.location ? <Text style={styles.location}>{item.location}</Text> : null}
                {item.reminder_sent && (
                  <View style={styles.reminderRow}>
                    <Ionicons name="notifications-outline" size={12} color={Colors.success} />
                    <Text style={styles.reminderText}> Reminder sent</Text>
                  </View>
                )}
              </View>
              <AppBadge label={item.status} variant={statusVariant[item.status] || 'neutral'} size="sm" />
            </View>
          </AppCard>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="calendar-outline" size={48} color={Colors.textMuted} />
            <Text style={styles.emptyText}>No appointments scheduled</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { padding: Spacing.md, paddingTop: 60 },
  title: { ...Typography.h2, color: Colors.text },
  subtitle: { ...Typography.body, color: Colors.textSecondary },
  list: { padding: Spacing.md, paddingTop: 0, paddingBottom: Spacing.xxl },
  apptCard: { marginBottom: Spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  dateBox: { width: 50, alignItems: 'center', backgroundColor: Colors.infoLight, borderRadius: 8, padding: 6 },
  dateDay: { ...Typography.h3, color: Colors.primary },
  dateMon: { ...Typography.caption, color: Colors.textSecondary },
  info: { flex: 1 },
  time: { ...Typography.bodyLarge, color: Colors.text, fontWeight: '600' },
  location: { ...Typography.bodySmall, color: Colors.textSecondary, marginTop: 2 },
  reminderRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  reminderText: { ...Typography.caption, color: Colors.success },
  empty: { alignItems: 'center', paddingTop: Spacing.xxl },
  emptyText: { ...Typography.body, color: Colors.textMuted, marginTop: Spacing.md },
});
