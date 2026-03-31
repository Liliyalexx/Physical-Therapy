import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { exerciseService } from '../../../services/exerciseService';
import { Colors, Typography, Spacing, Radius, Shadow } from '../../../theme';

const REGION_COLORS = [
  '#1A4A6B', '#2DB4D5', '#27AE60', '#F39C12', '#E74C3C',
  '#8E44AD', '#16A085', '#2C3E50', '#D35400', '#1ABC9C',
  '#C0392B', '#2980B9', '#8E44AD', '#27AE60',
];

export function ExerciseLibraryScreen({ navigation }: any) {
  const { data: regions, isLoading } = useQuery({
    queryKey: ['body-regions'],
    queryFn: exerciseService.bodyRegions,
  });

  const list = regions?.results || regions || [];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Exercise Library</Text>
        <Text style={styles.subtitle}>Select a body region</Text>
      </View>

      <FlatList
        data={list}
        keyExtractor={(item: any) => String(item.id)}
        numColumns={2}
        contentContainerStyle={styles.grid}
        renderItem={({ item, index }) => (
          <TouchableOpacity
            style={[styles.regionCard, { backgroundColor: REGION_COLORS[index % REGION_COLORS.length] }]}
            onPress={() => navigation.navigate('ExerciseCategories', { region: item })}
            activeOpacity={0.85}
          >
            <Ionicons name={(item.icon_name || 'body') as any} size={32} color="rgba(255,255,255,0.9)" />
            <Text style={styles.regionName}>{item.name}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { padding: Spacing.md, paddingTop: 60, paddingBottom: Spacing.sm },
  title: { ...Typography.h2, color: Colors.text },
  subtitle: { ...Typography.body, color: Colors.textSecondary },
  grid: { padding: Spacing.sm, paddingBottom: Spacing.xxl },
  regionCard: {
    flex: 1,
    margin: Spacing.sm / 2,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    minHeight: 110,
    justifyContent: 'space-between',
    ...Shadow.card,
  },
  regionName: { ...Typography.h4, color: Colors.textOnPrimary, marginTop: Spacing.sm },
});
