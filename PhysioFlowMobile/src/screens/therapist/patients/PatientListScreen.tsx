import React, { useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, RefreshControl,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { patientService } from '../../../services/patientService';
import { AppCard } from '../../../components/common/AppCard';
import { AppBadge } from '../../../components/common/AppBadge';
import { Colors, Typography, Spacing, Radius } from '../../../theme';

export function PatientListScreen({ navigation }: any) {
  const [search, setSearch] = useState('');

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['patients', search],
    queryFn: () => patientService.list(search ? { search } : undefined),
  });

  const patients = data?.results || data || [];

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Patients</Text>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => navigation.navigate('AddPatient')}
        >
          <Ionicons name="add" size={24} color={Colors.textOnPrimary} />
        </TouchableOpacity>
      </View>

      {/* Search */}
      <View style={styles.searchRow}>
        <Ionicons name="search" size={18} color={Colors.textMuted} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search patients..."
          placeholderTextColor={Colors.textMuted}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      {/* List */}
      <FlatList
        data={patients}
        keyExtractor={(item: any) => String(item.id)}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={refetch} tintColor={Colors.accent} />}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => navigation.navigate('PatientDetail', { patientId: item.id })}>
            <AppCard style={styles.patientCard}>
              <View style={styles.cardRow}>
                <View style={styles.avatarCircle}>
                  <Text style={styles.avatarText}>
                    {item.first_name?.[0]}{item.last_name?.[0]}
                  </Text>
                </View>
                <View style={styles.patientInfo}>
                  <Text style={styles.patientName}>{item.full_name}</Text>
                  <Text style={styles.patientDiagnosis} numberOfLines={1}>
                    {item.diagnosis || 'No diagnosis recorded'}
                  </Text>
                </View>
                <View style={styles.cardRight}>
                  <AppBadge
                    label={`${item.remaining_sessions} sessions`}
                    variant={item.remaining_sessions > 0 ? 'success' : 'error'}
                    size="sm"
                  />
                  <Ionicons name="chevron-forward" size={16} color={Colors.textMuted} style={{ marginTop: 4 }} />
                </View>
              </View>
            </AppCard>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="people-outline" size={48} color={Colors.textMuted} />
            <Text style={styles.emptyText}>No patients found</Text>
            <Text style={styles.emptySubtext}>Tap + to add your first patient</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: Spacing.md, paddingTop: 60 },
  title: { ...Typography.h2, color: Colors.text },
  addBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center' },
  searchRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface, margin: Spacing.md, borderRadius: Radius.md, paddingHorizontal: Spacing.md, borderWidth: 1, borderColor: Colors.border },
  searchIcon: { marginRight: Spacing.sm },
  searchInput: { flex: 1, ...Typography.body, color: Colors.text, paddingVertical: 12 },
  list: { padding: Spacing.md, paddingTop: 0, paddingBottom: Spacing.xxl },
  patientCard: { marginBottom: Spacing.sm },
  cardRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  avatarCircle: { width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.primaryLight, alignItems: 'center', justifyContent: 'center' },
  avatarText: { ...Typography.body, color: Colors.textOnPrimary, fontWeight: '700' },
  patientInfo: { flex: 1 },
  patientName: { ...Typography.bodyLarge, color: Colors.text, fontWeight: '600' },
  patientDiagnosis: { ...Typography.bodySmall, color: Colors.textSecondary, marginTop: 2 },
  cardRight: { alignItems: 'flex-end' },
  empty: { alignItems: 'center', paddingTop: Spacing.xxl },
  emptyText: { ...Typography.h4, color: Colors.textMuted, marginTop: Spacing.md },
  emptySubtext: { ...Typography.body, color: Colors.textMuted, marginTop: 4 },
});
