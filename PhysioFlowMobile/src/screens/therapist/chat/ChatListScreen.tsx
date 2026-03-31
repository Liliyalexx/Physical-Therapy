import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { chatService } from '../../../services/chatService';
import { AppCard } from '../../../components/common/AppCard';
import { Colors, Typography, Spacing } from '../../../theme';
import { formatDistanceToNow } from 'date-fns';
import { Ionicons } from '@expo/vector-icons';

export function ChatListScreen({ navigation }: any) {
  const { data: rooms, isLoading, refetch } = useQuery({
    queryKey: ['chat-rooms'],
    queryFn: chatService.rooms,
  });

  const list = rooms?.results || rooms || [];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Messages</Text>
      </View>

      <FlatList
        data={list}
        keyExtractor={(item: any) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={refetch} tintColor={Colors.accent} />}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => navigation.navigate('ChatRoom', { roomId: item.id, title: item.participant_name })}>
            <AppCard style={styles.roomCard}>
              <View style={styles.row}>
                <View style={styles.avatar}>
                  <Ionicons
                    name={item.room_type === 'therapist_doctor' ? 'medical' : 'person'}
                    size={22}
                    color={Colors.textOnPrimary}
                  />
                </View>
                <View style={styles.info}>
                  <View style={styles.nameRow}>
                    <Text style={styles.name}>{item.participant_name}</Text>
                    {item.last_message?.created_at && (
                      <Text style={styles.time}>
                        {formatDistanceToNow(new Date(item.last_message.created_at), { addSuffix: true })}
                      </Text>
                    )}
                  </View>
                  <View style={styles.msgRow}>
                    <Text style={styles.preview} numberOfLines={1}>
                      {item.last_message?.content || 'No messages yet'}
                    </Text>
                    {item.unread_count > 0 && (
                      <View style={styles.badge}>
                        <Text style={styles.badgeText}>{item.unread_count}</Text>
                      </View>
                    )}
                  </View>
                </View>
              </View>
            </AppCard>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="chatbubbles-outline" size={48} color={Colors.textMuted} />
            <Text style={styles.emptyText}>No conversations yet</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { padding: Spacing.md, paddingTop: 60 },
  title: { ...Typography.h2, color: Colors.text },
  list: { padding: Spacing.md, paddingTop: 0, paddingBottom: Spacing.xxl },
  roomCard: { marginBottom: Spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  avatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center' },
  info: { flex: 1 },
  nameRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  name: { ...Typography.bodyLarge, color: Colors.text, fontWeight: '600' },
  time: { ...Typography.caption, color: Colors.textMuted },
  msgRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 2 },
  preview: { ...Typography.body, color: Colors.textSecondary, flex: 1 },
  badge: { width: 20, height: 20, borderRadius: 10, backgroundColor: Colors.accent, alignItems: 'center', justifyContent: 'center', marginLeft: 8 },
  badgeText: { ...Typography.caption, color: Colors.textOnPrimary, fontWeight: '700' },
  empty: { alignItems: 'center', paddingTop: Spacing.xxl },
  emptyText: { ...Typography.body, color: Colors.textMuted, marginTop: Spacing.md },
});
