import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator,
} from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { patientService } from '../../../services/patientService';
import { AppInput } from '../../../components/common/AppInput';
import { AppButton } from '../../../components/common/AppButton';
import { Colors, Typography, Spacing } from '../../../theme';

export function EditPatientScreen({ navigation, route }: any) {
  const { patientId } = route.params;
  const queryClient = useQueryClient();

  const { data: patient, isLoading } = useQuery({
    queryKey: ['patient', patientId],
    queryFn: () => patientService.get(patientId),
  });

  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    date_of_birth: '',
    date_of_trauma: '',
    diagnosis: '',
    doctor_name: '',
    sessions_per_week: '',
    home_exercise_days_per_week: '',
  });

  useEffect(() => {
    if (patient) {
      setForm({
        first_name: patient.first_name || '',
        last_name: patient.last_name || '',
        email: patient.email || '',
        phone: patient.phone || '',
        date_of_birth: patient.date_of_birth || '',
        date_of_trauma: patient.date_of_trauma || '',
        diagnosis: patient.diagnosis || '',
        doctor_name: patient.doctor_name || '',
        sessions_per_week: patient.sessions_per_week != null ? String(patient.sessions_per_week) : '',
        home_exercise_days_per_week: patient.home_exercise_days_per_week != null ? String(patient.home_exercise_days_per_week) : '',
      });
    }
  }, [patient]);

  const set = (field: keyof typeof form) => (value: string) =>
    setForm(prev => ({ ...prev, [field]: value }));

  const mutation = useMutation({
    mutationFn: () => {
      const data: any = { ...form };
      if (form.sessions_per_week) data.sessions_per_week = Number(form.sessions_per_week);
      if (form.home_exercise_days_per_week) data.home_exercise_days_per_week = Number(form.home_exercise_days_per_week);
      if (!data.date_of_birth) delete data.date_of_birth;
      if (!data.date_of_trauma) delete data.date_of_trauma;
      if (!data.phone) delete data.phone;
      return patientService.update(patientId, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patient', patientId] });
      queryClient.invalidateQueries({ queryKey: ['patients'] });
      navigation.goBack();
    },
  });

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Edit Patient</Text>
        <View style={{ width: 32 }} />
      </View>

      <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
        <Text style={styles.sectionTitle}>Personal Info</Text>
        <AppInput label="First Name" placeholder="Jane" value={form.first_name} onChangeText={set('first_name')} />
        <AppInput label="Last Name" placeholder="Doe" value={form.last_name} onChangeText={set('last_name')} />
        <AppInput label="Email" placeholder="jane@example.com" value={form.email} onChangeText={set('email')} autoCapitalize="none" keyboardType="email-address" />
        <AppInput label="Phone" placeholder="+1 555 000 0000" value={form.phone} onChangeText={set('phone')} keyboardType="phone-pad" />
        <AppInput label="Date of Birth (yyyy-mm-dd)" placeholder="1990-01-15" value={form.date_of_birth} onChangeText={set('date_of_birth')} />

        <Text style={styles.sectionTitle}>Medical Info</Text>
        <AppInput label="Date of Trauma (yyyy-mm-dd)" placeholder="2024-03-01" value={form.date_of_trauma} onChangeText={set('date_of_trauma')} />
        <AppInput label="Diagnosis" placeholder="Describe the diagnosis..." value={form.diagnosis} onChangeText={set('diagnosis')} multiline numberOfLines={3} />
        <AppInput label="Doctor Name" placeholder="Dr. Smith" value={form.doctor_name} onChangeText={set('doctor_name')} />

        <Text style={styles.sectionTitle}>Session Plan</Text>
        <AppInput label="Sessions Per Week" placeholder="3" value={form.sessions_per_week} onChangeText={set('sessions_per_week')} keyboardType="numeric" />
        <AppInput label="Home Exercise Days Per Week" placeholder="4" value={form.home_exercise_days_per_week} onChangeText={set('home_exercise_days_per_week')} keyboardType="numeric" />

        {mutation.isError && (
          <Text style={styles.errorText}>Failed to save changes. Please try again.</Text>
        )}

        <AppButton
          title="Save Changes"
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
  loadingContainer: { flex: 1, backgroundColor: Colors.background, alignItems: 'center', justifyContent: 'center' },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingTop: 60, paddingHorizontal: Spacing.md, paddingBottom: Spacing.md,
    backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  backBtn: { padding: 4 },
  title: { ...Typography.h3, color: Colors.text },
  form: { padding: Spacing.md, paddingBottom: Spacing.xxl },
  sectionTitle: { ...Typography.h4, color: Colors.text, marginTop: Spacing.md, marginBottom: Spacing.sm },
  errorText: { ...Typography.body, color: Colors.error, marginBottom: Spacing.md },
  submitBtn: { marginTop: Spacing.md },
});
