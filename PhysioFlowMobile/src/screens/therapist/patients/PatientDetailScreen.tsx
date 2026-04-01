import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput,
  Modal, FlatList, ActivityIndicator,
} from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { patientService } from '../../../services/patientService';
import { programService } from '../../../services/programService';
import { appointmentService } from '../../../services/appointmentService';
import { assessmentService } from '../../../services/assessmentService';
import { AppCard } from '../../../components/common/AppCard';
import { AppBadge } from '../../../components/common/AppBadge';
import { AppButton } from '../../../components/common/AppButton';
import { Colors, Typography, Spacing, Radius } from '../../../theme';
import { format } from 'date-fns';

const TABS = ['Info', 'Programs', 'Appointments', 'Balance', 'Results', 'Notes'];

export function PatientDetailScreen({ navigation, route }: any) {
  const { patientId } = route.params;
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('Info');
  const [notes, setNotes] = useState('');
  const [notesEdited, setNotesEdited] = useState(false);
  const [txModalVisible, setTxModalVisible] = useState(false);
  const [txAmount, setTxAmount] = useState('');
  const [txType, setTxType] = useState<'purchase' | 'usage'>('purchase');

  const { data: patient, isLoading } = useQuery({
    queryKey: ['patient', patientId],
    queryFn: () => patientService.get(patientId),
  });

  useEffect(() => {
    if (patient && !notesEdited) {
      setNotes((patient as any).therapist_notes || '');
    }
  }, [patient]);

  const { data: programs } = useQuery({
    queryKey: ['programs', patientId],
    queryFn: () => programService.list(patientId),
    enabled: activeTab === 'Programs',
  });

  const { data: appointments } = useQuery({
    queryKey: ['appointments', 'patient', patientId],
    queryFn: () => appointmentService.list({ patient: patientId }),
    enabled: activeTab === 'Appointments',
  });

  const { data: balance } = useQuery({
    queryKey: ['balance', patientId],
    queryFn: () => appointmentService.getBalance(patientId),
    enabled: activeTab === 'Balance',
  });

  const { data: results } = useQuery({
    queryKey: ['results', patientId],
    queryFn: () => assessmentService.list(patientId),
    enabled: activeTab === 'Results',
  });

  const saveNotesMutation = useMutation({
    mutationFn: () => patientService.update(patientId, { therapist_notes: notes }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patient', patientId] });
      setNotesEdited(false);
    },
  });

  const addTxMutation = useMutation({
    mutationFn: () =>
      appointmentService.addTransaction(patientId, {
        amount: Number(txAmount),
        transaction_type: txType,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['balance', patientId] });
      setTxModalVisible(false);
      setTxAmount('');
    },
  });

  const programList = programs?.results || programs || [];
  const apptList = appointments?.results || appointments || [];
  const resultList = results?.results || results || [];

  const statusVariant: any = {
    scheduled: 'accent', completed: 'success', cancelled: 'error', no_show: 'warning',
  };

  const stageVariant: any = {
    START: 'primary', MID_TERM: 'warning', FINAL: 'success',
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerName} numberOfLines={1}>
            {patient?.full_name || `${patient?.first_name} ${patient?.last_name}`}
          </Text>
          {patient?.diagnosis ? (
            <AppBadge label={patient.diagnosis} variant="accent" size="sm" />
          ) : null}
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => navigation.navigate('EditPatient', { patientId })}
          >
            <Ionicons name="create-outline" size={20} color={Colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => navigation.navigate('InvitePatient', { patientId, email: patient?.email })}
          >
            <Ionicons name="mail-outline" size={20} color={Colors.accent} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Tab Bar */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabBar} contentContainerStyle={styles.tabBarContent}>
        {TABS.map(tab => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === tab && styles.tabActive]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>{tab}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Content */}
      <ScrollView style={styles.content} contentContainerStyle={styles.contentInner}>

        {/* INFO TAB */}
        {activeTab === 'Info' && (
          <View>
            <AppCard style={styles.infoCard}>
              <Text style={styles.infoSectionTitle}>Personal Info</Text>
              <InfoRow label="Email" value={patient?.email} />
              <InfoRow label="Phone" value={patient?.phone} />
              <InfoRow label="Date of Birth" value={patient?.date_of_birth} />
            </AppCard>
            <AppCard style={styles.infoCard}>
              <Text style={styles.infoSectionTitle}>Medical Info</Text>
              <InfoRow label="Date of Trauma" value={patient?.date_of_trauma} />
              <InfoRow label="Doctor" value={patient?.doctor_name} />
              <InfoRow label="Prescription" value={patient?.doctor_prescription_text} multiline />
            </AppCard>
            <AppCard style={styles.infoCard}>
              <Text style={styles.infoSectionTitle}>Session Plan</Text>
              <InfoRow label="Sessions / Week" value={patient?.sessions_per_week != null ? String(patient.sessions_per_week) : undefined} />
              <InfoRow label="Home Days / Week" value={patient?.home_exercise_days_per_week != null ? String(patient.home_exercise_days_per_week) : undefined} />
            </AppCard>
          </View>
        )}

        {/* PROGRAMS TAB */}
        {activeTab === 'Programs' && (
          <View>
            {programList.length === 0 ? (
              <AppCard style={styles.emptyCard}>
                <Ionicons name="barbell-outline" size={40} color={Colors.textMuted} />
                <Text style={styles.emptyText}>No programs yet</Text>
              </AppCard>
            ) : (
              programList.map((prog: any) => (
                <TouchableOpacity
                  key={prog.id}
                  onPress={() => navigation.navigate('ProgramDetail', { patientId, programId: String(prog.id) })}
                >
                  <AppCard style={styles.listCard}>
                    <View style={styles.rowBetween}>
                      <View style={styles.flex1}>
                        <Text style={styles.cardTitle}>{prog.name}</Text>
                        <Text style={styles.cardSub}>{prog.items?.length ?? 0} exercises</Text>
                      </View>
                      <AppBadge
                        label={prog.program_type === 'home' ? 'Home' : 'Clinic'}
                        variant={prog.program_type === 'home' ? 'accent' : 'primary'}
                        size="sm"
                      />
                    </View>
                  </AppCard>
                </TouchableOpacity>
              ))
            )}
            <AppButton
              title="+ New Program"
              variant="outline"
              onPress={() => navigation.navigate('CreateProgram', { patientId })}
              style={styles.fabLike}
            />
          </View>
        )}

        {/* APPOINTMENTS TAB */}
        {activeTab === 'Appointments' && (
          <View>
            {apptList.length === 0 ? (
              <AppCard style={styles.emptyCard}>
                <Ionicons name="calendar-outline" size={40} color={Colors.textMuted} />
                <Text style={styles.emptyText}>No appointments yet</Text>
              </AppCard>
            ) : (
              apptList.map((appt: any) => (
                <TouchableOpacity
                  key={appt.id}
                  onPress={() => navigation.navigate('AppointmentDetail', { appointmentId: appt.id })}
                >
                  <AppCard style={styles.listCard}>
                    <View style={styles.rowBetween}>
                      <View style={styles.flex1}>
                        <Text style={styles.cardTitle}>
                          {appt.scheduled_at ? format(new Date(appt.scheduled_at), 'MMM d, yyyy · HH:mm') : '—'}
                        </Text>
                        <Text style={styles.cardSub}>{appt.duration_minutes} min{appt.location ? ` · ${appt.location}` : ''}</Text>
                      </View>
                      <AppBadge label={appt.status} variant={statusVariant[appt.status] || 'neutral'} size="sm" />
                    </View>
                  </AppCard>
                </TouchableOpacity>
              ))
            )}
            <AppButton
              title="+ New Appointment"
              variant="outline"
              onPress={() => navigation.navigate('CreateAppointment', { patientId })}
              style={styles.fabLike}
            />
          </View>
        )}

        {/* BALANCE TAB */}
        {activeTab === 'Balance' && (
          <View>
            <AppCard style={styles.balanceCard}>
              <Text style={styles.balanceLabel}>Remaining Sessions</Text>
              <Text style={styles.balanceNumber}>{balance?.remaining_sessions ?? patient?.remaining_sessions ?? 0}</Text>
              <View style={styles.balanceRow}>
                <View style={styles.balanceStat}>
                  <Text style={styles.balanceStatNum}>{balance?.total_purchased ?? 0}</Text>
                  <Text style={styles.balanceStatLabel}>Purchased</Text>
                </View>
                <View style={styles.balanceDivider} />
                <View style={styles.balanceStat}>
                  <Text style={styles.balanceStatNum}>{balance?.total_used ?? 0}</Text>
                  <Text style={styles.balanceStatLabel}>Used</Text>
                </View>
              </View>
            </AppCard>
            {(balance?.transactions || []).map((tx: any, idx: number) => (
              <AppCard key={idx} style={styles.listCard}>
                <View style={styles.rowBetween}>
                  <View>
                    <Text style={styles.cardTitle}>{tx.transaction_type === 'purchase' ? 'Purchase' : 'Usage'}</Text>
                    <Text style={styles.cardSub}>{tx.created_at ? format(new Date(tx.created_at), 'MMM d, yyyy') : ''}</Text>
                  </View>
                  <AppBadge
                    label={`${tx.transaction_type === 'purchase' ? '+' : '-'}${tx.amount}`}
                    variant={tx.transaction_type === 'purchase' ? 'success' : 'warning'}
                    size="sm"
                  />
                </View>
              </AppCard>
            ))}
            <AppButton
              title="Add Transaction"
              variant="outline"
              onPress={() => setTxModalVisible(true)}
              style={styles.fabLike}
            />
          </View>
        )}

        {/* RESULTS TAB */}
        {activeTab === 'Results' && (
          <View>
            {resultList.length === 0 ? (
              <AppCard style={styles.emptyCard}>
                <Ionicons name="stats-chart-outline" size={40} color={Colors.textMuted} />
                <Text style={styles.emptyText}>No test results yet</Text>
              </AppCard>
            ) : (
              resultList.map((res: any) => (
                <AppCard key={res.id} style={styles.listCard}>
                  <View style={styles.rowBetween}>
                    <View style={styles.flex1}>
                      <View style={styles.resultHeader}>
                        <AppBadge label={res.stage} variant={stageVariant[res.stage] || 'neutral'} size="sm" />
                        <Text style={styles.resultDate}>
                          {res.test_date ? format(new Date(res.test_date), 'MMM d, yyyy') : ''}
                        </Text>
                      </View>
                      <View style={styles.scoresRow}>
                        <ScoreChip label="Pain" value={res.pain_score} max={10} />
                        <ScoreChip label="Mobility" value={res.mobility_score} max={100} />
                        <ScoreChip label="Strength" value={res.strength_score} max={100} />
                        <ScoreChip label="Function" value={res.functional_score} max={100} />
                      </View>
                    </View>
                  </View>
                </AppCard>
              ))
            )}
            <AppButton
              title="+ Record Result"
              variant="outline"
              onPress={() => navigation.navigate('CreateTestResult', { patientId })}
              style={styles.fabLike}
            />
          </View>
        )}

        {/* NOTES TAB */}
        {activeTab === 'Notes' && (
          <View>
            <AppCard>
              <Text style={styles.notesLabel}>Therapist Notes</Text>
              <TextInput
                style={styles.notesInput}
                value={notes}
                onChangeText={v => { setNotes(v); setNotesEdited(true); }}
                multiline
                placeholder="Add notes about this patient..."
                placeholderTextColor={Colors.textMuted}
              />
              <AppButton
                title="Save Notes"
                onPress={() => saveNotesMutation.mutate()}
                loading={saveNotesMutation.isPending}
                style={styles.saveBtn}
              />
            </AppCard>
          </View>
        )}
      </ScrollView>

      {/* Transaction Modal */}
      <Modal visible={txModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Add Transaction</Text>
            <View style={styles.txTypeRow}>
              {(['purchase', 'usage'] as const).map(t => (
                <TouchableOpacity
                  key={t}
                  style={[styles.txTypeBtn, txType === t && styles.txTypeBtnActive]}
                  onPress={() => setTxType(t)}
                >
                  <Text style={[styles.txTypeBtnText, txType === t && styles.txTypeBtnTextActive]}>
                    {t === 'purchase' ? 'Purchase' : 'Usage'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <TextInput
              style={styles.txInput}
              value={txAmount}
              onChangeText={setTxAmount}
              keyboardType="numeric"
              placeholder="Number of sessions"
              placeholderTextColor={Colors.textMuted}
            />
            <View style={styles.modalBtns}>
              <AppButton title="Cancel" variant="ghost" onPress={() => setTxModalVisible(false)} style={styles.modalBtn} />
              <AppButton
                title="Add"
                onPress={() => addTxMutation.mutate()}
                loading={addTxMutation.isPending}
                style={styles.modalBtn}
              />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function InfoRow({ label, value, multiline }: { label: string; value?: string; multiline?: boolean }) {
  if (!value) return null;
  return (
    <View style={infoRowStyles.row}>
      <Text style={infoRowStyles.label}>{label}</Text>
      <Text style={[infoRowStyles.value, multiline && infoRowStyles.multiline]}>{value}</Text>
    </View>
  );
}

const infoRowStyles = StyleSheet.create({
  row: { flexDirection: 'row', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: Colors.borderLight },
  label: { ...Typography.bodySmall, color: Colors.textSecondary, width: 130 },
  value: { ...Typography.body, color: Colors.text, flex: 1 },
  multiline: { flexWrap: 'wrap' },
});

function ScoreChip({ label, value, max }: { label: string; value?: number; max: number }) {
  if (value == null) return null;
  return (
    <View style={scoreStyles.chip}>
      <Text style={scoreStyles.val}>{value}/{max}</Text>
      <Text style={scoreStyles.lbl}>{label}</Text>
    </View>
  );
}

const scoreStyles = StyleSheet.create({
  chip: { alignItems: 'center', marginRight: 12 },
  val: { ...Typography.bodyLarge, color: Colors.primary, fontWeight: '700' },
  lbl: { ...Typography.caption, color: Colors.textMuted },
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  loadingContainer: { flex: 1, backgroundColor: Colors.background, alignItems: 'center', justifyContent: 'center' },
  header: {
    flexDirection: 'row', alignItems: 'center', paddingTop: 60, paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.sm, backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  backBtn: { padding: 4, marginRight: Spacing.sm },
  headerCenter: { flex: 1, gap: 4 },
  headerName: { ...Typography.h3, color: Colors.text },
  headerActions: { flexDirection: 'row', gap: Spacing.sm },
  actionBtn: { padding: 6 },
  tabBar: { backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border, maxHeight: 46 },
  tabBarContent: { paddingHorizontal: Spacing.sm },
  tab: { paddingHorizontal: Spacing.md, paddingVertical: 12, marginRight: 4 },
  tabActive: { borderBottomWidth: 2, borderBottomColor: Colors.primary },
  tabText: { ...Typography.body, color: Colors.textMuted },
  tabTextActive: { color: Colors.primary, fontWeight: '600' },
  content: { flex: 1 },
  contentInner: { padding: Spacing.md, paddingBottom: Spacing.xxl },
  infoCard: { marginBottom: Spacing.md },
  infoSectionTitle: { ...Typography.h4, color: Colors.text, marginBottom: Spacing.sm },
  listCard: { marginBottom: Spacing.sm },
  emptyCard: { alignItems: 'center', padding: Spacing.xl, gap: Spacing.md },
  emptyText: { ...Typography.body, color: Colors.textMuted },
  rowBetween: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  flex1: { flex: 1 },
  cardTitle: { ...Typography.bodyLarge, color: Colors.text, fontWeight: '600' },
  cardSub: { ...Typography.bodySmall, color: Colors.textSecondary, marginTop: 2 },
  fabLike: { marginTop: Spacing.sm },
  balanceCard: { marginBottom: Spacing.md, alignItems: 'center', padding: Spacing.lg },
  balanceLabel: { ...Typography.body, color: Colors.textSecondary },
  balanceNumber: { fontSize: 64, fontWeight: '700', color: Colors.primary, lineHeight: 72 },
  balanceRow: { flexDirection: 'row', marginTop: Spacing.md, gap: Spacing.lg },
  balanceStat: { alignItems: 'center' },
  balanceStatNum: { ...Typography.h3, color: Colors.text },
  balanceStatLabel: { ...Typography.caption, color: Colors.textMuted },
  balanceDivider: { width: 1, backgroundColor: Colors.border },
  resultHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginBottom: Spacing.sm },
  resultDate: { ...Typography.bodySmall, color: Colors.textSecondary },
  scoresRow: { flexDirection: 'row', flexWrap: 'wrap' },
  notesLabel: { ...Typography.h4, color: Colors.text, marginBottom: Spacing.md },
  notesInput: {
    ...Typography.body, color: Colors.text, backgroundColor: Colors.surfaceAlt,
    borderRadius: Radius.md, borderWidth: 1, borderColor: Colors.border,
    padding: Spacing.md, minHeight: 160, textAlignVertical: 'top',
  },
  saveBtn: { marginTop: Spacing.md },
  modalOverlay: { flex: 1, backgroundColor: Colors.overlay, justifyContent: 'flex-end' },
  modalBox: { backgroundColor: Colors.surface, borderTopLeftRadius: Radius.xl, borderTopRightRadius: Radius.xl, padding: Spacing.lg },
  modalTitle: { ...Typography.h3, color: Colors.text, marginBottom: Spacing.md },
  txTypeRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.md },
  txTypeBtn: {
    flex: 1, paddingVertical: 10, borderRadius: Radius.md,
    borderWidth: 1.5, borderColor: Colors.border, alignItems: 'center',
  },
  txTypeBtnActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  txTypeBtnText: { ...Typography.body, color: Colors.textSecondary },
  txTypeBtnTextActive: { color: Colors.textOnPrimary, fontWeight: '600' },
  txInput: {
    ...Typography.bodyLarge, color: Colors.text, backgroundColor: Colors.surfaceAlt,
    borderRadius: Radius.md, borderWidth: 1, borderColor: Colors.border,
    padding: Spacing.md, marginBottom: Spacing.md,
  },
  modalBtns: { flexDirection: 'row', gap: Spacing.sm },
  modalBtn: { flex: 1 },
});
