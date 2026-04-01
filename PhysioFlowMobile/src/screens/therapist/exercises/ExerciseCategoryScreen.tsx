import React, { useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { exerciseService } from '../../../services/exerciseService';
import { AppCard } from '../../../components/common/AppCard';
import { Colors, Typography, Spacing, Radius } from '../../../theme';

export function ExerciseCategoryScreen({ navigation, route }: any) {
  const { bodyRegionId, regionName, region } = route.params;
  const id = bodyRegionId ?? region?.id;
  const name = regionName ?? region?.name ?? 'Exercises';

  const [search, setSearch] = useState('');

  const { data: categories, isLoading } = useQuery({
    queryKey: ['categories', id],
    queryFn: () => exerciseService.categories(id),
  });

  const { data: exercisesData } = useQuery({
    queryKey: ['exercises', 'region', id],
    queryFn: () => exerciseService.list({ category: undefined }),
  });

  const catList: any[] = categories?.results || categories || [];

  const filtered = search
    ? catList.filter((c: any) => c.name?.toLowerCase().includes(search.toLowerCase()))
    : catList;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.title}>{name}</Text>
          <Text style={styles.subtitle}>Select a category</Text>
        </View>
      </View>

      <View style={styles.searchRow}>
        <Ionicons name="search" size={18} color={Colors.textMuted} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search categories..."
          placeholderTextColor={Colors.textMuted}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item: any) => String(item.id)}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => navigation.navigate('ExerciseDetail', {
              categoryId: item.id,
              categoryName: item.name,
            })}
          >
            <AppCard style={styles.catCard}>
              <View style={styles.catRow}>
                <View style={styles.catIcon}>
                  <Ionicons name="fitness-outline" size={22} color={Colors.primary} />
                </View>
                <View style={styles.catInfo}>
                  <Text style={styles.catName}>{item.name}</Text>
                  {item.exercise_count != null && (
                    <Text style={styles.catCount}>{item.exercise_count} exercises</Text>
                  )}
                </View>
                <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
              </View>
            </AppCard>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="layers-outline" size={48} color={Colors.textMuted} />
            <Text style={styles.emptyText}>
              {isLoading ? 'Loading...' : 'No categories found'}
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingTop: 60, paddingHorizontal: Spacing.md, paddingBottom: Spacing.md,
    backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  backBtn: { padding: 4, marginRight: Spacing.md },
  headerCenter: {},
  title: { ...Typography.h3, color: Colors.text },
  subtitle: { ...Typography.bodySmall, color: Colors.textSecondary },
  searchRow: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface,
    margin: Spacing.md, borderRadius: Radius.md, paddingHorizontal: Spacing.md,
    borderWidth: 1, borderColor: Colors.border,
  },
  searchIcon: { marginRight: Spacing.sm },
  searchInput: { flex: 1, ...Typography.body, color: Colors.text, paddingVertical: 12 },
  list: { paddingHorizontal: Spacing.md, paddingBottom: Spacing.xxl },
  catCard: { marginBottom: Spacing.sm },
  catRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  catIcon: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: Colors.infoLight, alignItems: 'center', justifyContent: 'center',
  },
  catInfo: { flex: 1 },
  catName: { ...Typography.bodyLarge, color: Colors.text, fontWeight: '600' },
  catCount: { ...Typography.bodySmall, color: Colors.textSecondary, marginTop: 2 },
  empty: { alignItems: 'center', paddingTop: Spacing.xxl, gap: Spacing.md },
  emptyText: { ...Typography.body, color: Colors.textMuted },
});
