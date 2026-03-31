import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { useAuth } from '../../hooks/useAuth';
import { authService } from '../../services/authService';
import { AppButton } from '../../components/common/AppButton';
import { AppInput } from '../../components/common/AppInput';
import { Colors, Typography, Spacing, Radius } from '../../theme';

export function RegisterScreen() {
  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  const { registerPatient } = useAuth();
  const inviteToken = route.params?.token;

  const [inviteInfo, setInviteInfo] = useState<any>(null);
  const [form, setForm] = useState({ first_name: '', last_name: '', password: '', password2: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (inviteToken) {
      authService.validateInvite(inviteToken).then(setInviteInfo).catch(() => {
        Alert.alert('Invalid Link', 'This invitation is invalid or has expired.');
        navigation.navigate('Login');
      });
    }
  }, [inviteToken]);

  const set = (key: string) => (val: string) => setForm(f => ({ ...f, [key]: val }));

  const handleRegister = async () => {
    if (!form.first_name || !form.last_name || !form.password) {
      Alert.alert('Error', 'All fields are required.');
      return;
    }
    if (form.password !== form.password2) {
      Alert.alert('Error', 'Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      await registerPatient({
        email: inviteInfo?.email,
        first_name: form.first_name,
        last_name: form.last_name,
        password: form.password,
        password2: form.password2,
        invite_token: inviteToken,
      });
    } catch (err: any) {
      Alert.alert('Error', JSON.stringify(err?.response?.data));
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Text style={styles.appName}>PhysioFlow</Text>
          {inviteInfo && (
            <View style={styles.inviteInfo}>
              <Text style={styles.inviteText}>
                Invited by <Text style={styles.inviteHighlight}>{inviteInfo.therapist_name}</Text>
              </Text>
              <Text style={styles.inviteClinic}>{inviteInfo.clinic_name}</Text>
            </View>
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Create Your Account</Text>
          {inviteInfo?.email && (
            <AppInput label="Email" value={inviteInfo.email} onChangeText={() => {}} editable={false} />
          )}
          <AppInput label="First Name *" placeholder="Your first name" value={form.first_name} onChangeText={set('first_name')} />
          <AppInput label="Last Name *" placeholder="Your last name" value={form.last_name} onChangeText={set('last_name')} />
          <AppInput label="Password *" placeholder="Min 8 characters" value={form.password} onChangeText={set('password')} secureTextEntry />
          <AppInput label="Confirm Password *" placeholder="Repeat password" value={form.password2} onChangeText={set('password2')} secureTextEntry />
          <AppButton title="Create Account" onPress={handleRegister} loading={loading} style={{ marginTop: Spacing.md }} />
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
  inviteInfo: { alignItems: 'center', marginTop: Spacing.md, padding: Spacing.md, backgroundColor: Colors.infoLight, borderRadius: Radius.md },
  inviteText: { ...Typography.body, color: Colors.text },
  inviteHighlight: { fontWeight: '700', color: Colors.primary },
  inviteClinic: { ...Typography.bodySmall, color: Colors.textSecondary, marginTop: 2 },
  card: { backgroundColor: Colors.surface, borderRadius: Radius.xl, padding: Spacing.lg },
  cardTitle: { ...Typography.h3, color: Colors.text, marginBottom: Spacing.md },
});
