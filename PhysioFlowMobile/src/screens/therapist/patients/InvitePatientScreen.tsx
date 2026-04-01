import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useMutation } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { patientService } from '../../../services/patientService';
import { AppCard } from '../../../components/common/AppCard';
import { AppButton } from '../../../components/common/AppButton';
import { Colors, Typography, Spacing, Radius } from '../../../theme';

export function InvitePatientScreen({ navigation, route }: any) {
  const { patientId, email } = route.params;
  const [sent, setSent] = useState(false);

  const mutation = useMutation({
    mutationFn: () => patientService.invite(patientId),
    onSuccess: () => setSent(true),
  });

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Invite Patient</Text>
        <View style={{ width: 32 }} />
      </View>

      <View style={styles.content}>
        {sent ? (
          <AppCard style={styles.successCard}>
            <Ionicons name="checkmark-circle" size={64} color={Colors.success} style={styles.icon} />
            <Text style={styles.successTitle}>Invite Sent!</Text>
            <Text style={styles.successBody}>
              An invitation email has been sent to {email || 'the patient'}. They will receive a link to set up their account.
            </Text>
            <AppButton title="Done" onPress={() => navigation.goBack()} style={styles.doneBtn} />
          </AppCard>
        ) : (
          <AppCard style={styles.card}>
            <View style={styles.emailRow}>
              <Ionicons name="mail-outline" size={32} color={Colors.primary} style={styles.emailIcon} />
              <Text style={styles.emailText}>{email || 'No email on file'}</Text>
            </View>

            <Text style={styles.description}>
              Sending an invite will email this patient a link to download the PhysioFlow app and create their patient account.
              They will be linked to your practice automatically.
            </Text>

            <View style={styles.bulletList}>
              <BulletItem text="Patient receives a welcome email" />
              <BulletItem text="They can view their programs and schedule" />
              <BulletItem text="You can track their home exercise completion" />
            </View>

            {mutation.isError && (
              <Text style={styles.errorText}>Failed to send invite. Please try again.</Text>
            )}

            <AppButton
              title="Send Invite"
              onPress={() => mutation.mutate()}
              loading={mutation.isPending}
              style={styles.sendBtn}
            />
          </AppCard>
        )}
      </View>
    </View>
  );
}

function BulletItem({ text }: { text: string }) {
  return (
    <View style={bulletStyles.row}>
      <Ionicons name="checkmark-circle-outline" size={16} color={Colors.success} />
      <Text style={bulletStyles.text}>{text}</Text>
    </View>
  );
}

const bulletStyles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  text: { ...Typography.body, color: Colors.textSecondary, flex: 1 },
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingTop: 60, paddingHorizontal: Spacing.md, paddingBottom: Spacing.md,
    backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  backBtn: { padding: 4 },
  title: { ...Typography.h3, color: Colors.text },
  content: { flex: 1, padding: Spacing.md, justifyContent: 'center' },
  card: { gap: Spacing.md },
  emailRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.infoLight, borderRadius: Radius.md, padding: Spacing.md },
  emailIcon: { marginRight: Spacing.md },
  emailText: { ...Typography.bodyLarge, color: Colors.primary, fontWeight: '600' },
  description: { ...Typography.body, color: Colors.textSecondary, lineHeight: 22 },
  bulletList: { gap: 2 },
  errorText: { ...Typography.body, color: Colors.error },
  sendBtn: {},
  successCard: { alignItems: 'center', gap: Spacing.md },
  icon: { marginBottom: Spacing.sm },
  successTitle: { ...Typography.h2, color: Colors.success },
  successBody: { ...Typography.body, color: Colors.textSecondary, textAlign: 'center', lineHeight: 22 },
  doneBtn: { alignSelf: 'stretch' },
});
