import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, Alert, TouchableOpacity,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../hooks/useAuth';
import { AppButton } from '../../components/common/AppButton';
import { AppInput } from '../../components/common/AppInput';
import { Colors, Typography, Spacing, Radius } from '../../theme';

export function TherapistRegisterScreen() {
  const navigation = useNavigation<any>();
  const { registerTherapist } = useAuth();
  const [form, setForm] = useState({
    email: '', first_name: '', last_name: '',
    password: '', password2: '', clinic_name: '', license_number: '',
  });
  const [loading, setLoading] = useState(false);

  const set = (key: string) => (val: string) => setForm(f => ({ ...f, [key]: val }));

  const handleRegister = async () => {
    if (!form.email || !form.first_name || !form.last_name || !form.password || !form.clinic_name) {
      Alert.alert('Error', 'Please fill all required fields.');
      return;
    }
    if (form.password !== form.password2) {
      Alert.alert('Error', 'Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      await registerTherapist(form);
    } catch (err: any) {
      const msg = err?.response?.data;
      Alert.alert('Registration Failed', JSON.stringify(msg));
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Text style={styles.appName}>PhysioFlow</Text>
          <Text style={styles.subtitle}>Create your therapist account</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.section}>Personal Information</Text>
          <AppInput label="First Name *" placeholder="John" value={form.first_name} onChangeText={set('first_name')} />
          <AppInput label="Last Name *" placeholder="Smith" value={form.last_name} onChangeText={set('last_name')} />
          <AppInput label="Email *" placeholder="doctor@clinic.com" value={form.email} onChangeText={set('email')} keyboardType="email-address" autoCapitalize="none" />

          <Text style={[styles.section, { marginTop: Spacing.md }]}>Clinic Information</Text>
          <AppInput label="Clinic Name *" placeholder="PhysioHealth Clinic" value={form.clinic_name} onChangeText={set('clinic_name')} />
          <AppInput label="License Number" placeholder="PT-12345" value={form.license_number} onChangeText={set('license_number')} />

          <Text style={[styles.section, { marginTop: Spacing.md }]}>Security</Text>
          <AppInput label="Password *" placeholder="Min 8 characters" value={form.password} onChangeText={set('password')} secureTextEntry />
          <AppInput label="Confirm Password *" placeholder="Repeat password" value={form.password2} onChangeText={set('password2')} secureTextEntry />

          <AppButton title="Create Account" onPress={handleRegister} loading={loading} style={{ marginTop: Spacing.md }} />
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Already have an account? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={styles.footerLink}>Sign In</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.background },
  container: { flexGrow: 1, padding: Spacing.lg },
  header: { alignItems: 'center', paddingTop: Spacing.xxl, paddingBottom: Spacing.lg },
  appName: { ...Typography.h1, color: Colors.primary },
  subtitle: { ...Typography.body, color: Colors.textSecondary, marginTop: 4 },
  card: { backgroundColor: Colors.surface, borderRadius: Radius.xl, padding: Spacing.lg, marginBottom: Spacing.lg },
  section: { ...Typography.h4, color: Colors.primary, marginBottom: Spacing.sm },
  footer: { flexDirection: 'row', justifyContent: 'center', paddingBottom: Spacing.lg },
  footerText: { ...Typography.body, color: Colors.textSecondary },
  footerLink: { ...Typography.body, color: Colors.primary, fontWeight: '600' },
});
