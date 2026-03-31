import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Calendar } from 'react-native-calendars';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { appointmentService } from '../../../services/appointmentService';
import { AppCard } from '../../../components/common/AppCard';
import { AppBadge } from '../../../components/common/AppBadge';
import { Colors, Typography, Spacing, Radius } from '../../../theme';
import { format } from 'date-fns';

export function AppointmentCalendarScreen({ navigation }: any) {
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));

  const { data: appointments } = useQuery({
    queryKey: ['appointments'],
    queryFn: () => appointmentService.list({ status: 'scheduled' }),
  });

  const all: any[] = appointments?.results || appointments || [];

  const markedDates = all.reduce((acc: any, appt: any) => {
    const d = appt.scheduled_at?.split('T')[0];
    if (d) {
      acc[d] = { marked: true, dotColor: Colors.accent };
    }
    return acc;
  }, {});

  if (selectedDate) {
    markedDates[selectedDate] = {
      ...(markedDates[selectedDate] || {}),
      selected: true,
      selectedColor: Colors.primary,
    };
  }

  const dayAppointments = all.filter(
    (a: any) => a.scheduled_at?.split('T')[0] === selectedDate
  );

  const statusVariant: any = {
    scheduled: 'accent',
    completed: 'success',
    cancelled: 'error',
    no_show: 'warning',
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Calendar</Text>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => navigation.navigate('CreateAppointment')}
        >
          <Ionicons name="add" size={24} color={Colors.textOnPrimary} />
        </TouchableOpacity>
      </View>

      <Calendar
        onDayPress={(day: any) => setSelectedDate(day.dateString)}
        markedDates={markedDates}
        theme={{
          backgroundColor: Colors.background,
          calendarBackground: Colors.surface,
          selectedDayBackgroundColor: Colors.primary,
          todayTextColor: Colors.accent,
          arrowColor: Colors.primary,
          textSectionTitleColor: Colors.textSecondary,
          dayTextColor: Colors.text,
          monthTextColor: Colors.text,
          textDayFontFamily: 'System',
          textMonthFontFamily: 'System',
        }}
      />

      <View style={styles.dayHeader}>
        <Text style={styles.dayTitle}>
          {format(new Date(selectedDate + 'T12:00:00'), 'MMMM d, yyyy')}
        </Text>
        <Text style={styles.dayCount}>{dayAppointments.length} appointment{dayAppointments.length !== 1 ? 's' : ''}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.apptList}>
        {dayAppointments.length === 0 ? (
          <AppCard style={styles.emptyCard}>
            <Text style={styles.emptyText}>No appointments on this day</Text>
          </AppCard>
        ) : (
          dayAppointments.map((appt: any) => (
            <TouchableOpacity
              key={appt.id}
              onPress={() => navigation.navigate('AppointmentDetail', { appointmentId: appt.id })}
            >
              <AppCard style={styles.apptCard}>
                <View style={styles.apptRow}>
                  <View style={styles.timeBox}>
                    <Text style={styles.timeText}>{format(new Date(appt.scheduled_at), 'HH:mm')}</Text>
                    <Text style={styles.durationText}>{appt.duration_minutes}m</Text>
                  </View>
                  <View style={styles.apptInfo}>
                    <Text style={styles.patientName}>{appt.patient_name}</Text>
                    {appt.location ? <Text style={styles.locationText}>{appt.location}</Text> : null}
                  </View>
                  <AppBadge label={appt.status} variant={statusVariant[appt.status] || 'neutral'} size="sm" />
                </View>
              </AppCard>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: Spacing.md, paddingTop: 60 },
  title: { ...Typography.h2, color: Colors.text },
  addBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center' },
  dayHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: Spacing.md, paddingBottom: Spacing.sm },
  dayTitle: { ...Typography.h4, color: Colors.text },
  dayCount: { ...Typography.bodySmall, color: Colors.textSecondary },
  apptList: { padding: Spacing.md, paddingBottom: Spacing.xxl },
  emptyCard: { alignItems: 'center', padding: Spacing.xl },
  emptyText: { ...Typography.body, color: Colors.textMuted },
  apptCard: { marginBottom: Spacing.sm },
  apptRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  timeBox: { alignItems: 'center', width: 50 },
  timeText: { ...Typography.h4, color: Colors.primary },
  durationText: { ...Typography.caption, color: Colors.textSecondary },
  apptInfo: { flex: 1 },
  patientName: { ...Typography.bodyLarge, color: Colors.text, fontWeight: '600' },
  locationText: { ...Typography.bodySmall, color: Colors.textSecondary },
});
