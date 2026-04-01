import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
} from 'react-native';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { patientService } from '../../../services/patientService';
import { AppInput } from '../../../components/common/AppInput';
import { AppButton } from '../../../components/common/AppButton';
import { Colors, Typography, Spacing } from '../../../theme';

export function AddPatientScreen({ navigation }: any) {
  const queryClient = useQueryClient();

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
      return patientService.create(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patients'] });
      navigation.goBack();
    },
  });

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Add Patient</Text>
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
          <Text style={styles.errorText}>Failed to add patient. Please check the form and try again.</Text>
        )}

        <AppButton
          title="Add Patient"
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
