import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity,
  KeyboardAvoidingView, Platform, ActivityIndicator,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useSelector, useDispatch } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { chatService } from '../../../services/chatService';
import { useChatWebSocket } from '../../../hooks/useWebSocket';
import { setMessages } from '../../../store/chatSlice';
import { RootState } from '../../../store';
import { Colors, Typography, Spacing, Radius } from '../../../theme';
import { format } from 'date-fns';

function ChatRoom({ roomId, title }: { roomId: string; title: string }) {
  const dispatch = useDispatch();
  const user = useSelector((s: RootState) => s.auth.user);
  const messages = useSelector((s: RootState) => s.chat.rooms[roomId] || []);
  const typingUsers = useSelector((s: RootState) => s.chat.typingUsers[roomId] || []);
  const [text, setText] = useState('');
  const flatRef = useRef<FlatList>(null);
  const { sendMessage, sendTyping } = useChatWebSocket(roomId);

  const { data: messagesData, isLoading } = useQuery({
    queryKey: ['messages', roomId],
    queryFn: () => chatService.messages(roomId),
  });

  useEffect(() => {
    if (messagesData) {
      const msgs = (messagesData as any)?.results || messagesData || [];
      dispatch(setMessages({ roomId, messages: [...msgs].reverse() }));
    }
  }, [messagesData]);

  useEffect(() => {
    if (messages.length > 0) {
      flatRef.current?.scrollToEnd({ animated: true });
    }
  }, [messages.length]);

  const handleSend = () => {
    const content = text.trim();
    if (!content) return;
    sendMessage(content);
    setText('');
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={90}
    >
      {isLoading ? (
        <ActivityIndicator style={styles.loader} color={Colors.accent} />
      ) : (
        <FlatList
          ref={flatRef}
          data={messages}
          keyExtractor={(item: any) => item.id}
          contentContainerStyle={styles.messageList}
          renderItem={({ item }) => {
            const isMine = item.sender_id === user?.id;
            return (
              <View style={[styles.bubble, isMine ? styles.bubbleMine : styles.bubbleOther]}>
                {!isMine && <Text style={styles.senderName}>{item.sender_name}</Text>}
                <Text style={[styles.bubbleText, isMine && styles.bubbleTextMine]}>{item.content}</Text>
                <Text style={[styles.bubbleTime, isMine && styles.bubbleTimeMine]}>
                  {format(new Date(item.created_at), 'HH:mm')}
                </Text>
              </View>
            );
          }}
        />
      )}

      {typingUsers.length > 0 && (
        <View style={styles.typingIndicator}>
          <Text style={styles.typingText}>typing...</Text>
        </View>
      )}

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Type a message..."
          placeholderTextColor={Colors.textMuted}
          value={text}
          onChangeText={(v) => {
            setText(v);
            sendTyping(v.length > 0);
          }}
          multiline
          maxLength={2000}
        />
        <TouchableOpacity style={styles.sendBtn} onPress={handleSend} disabled={!text.trim()}>
          <Ionicons name="send" size={20} color={text.trim() ? Colors.textOnPrimary : Colors.textMuted} />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

export function PatientChatScreen() {
  const { data: rooms } = useQuery({
    queryKey: ['chat-rooms'],
    queryFn: chatService.rooms,
  });

  const list = rooms?.results || rooms || [];
  const therapistRoom = list.find((r: any) => r.room_type === 'therapist_patient');

  if (!therapistRoom) {
    return (
      <View style={styles.emptyContainer}>
        <Ionicons name="chatbubble-outline" size={48} color={Colors.textMuted} />
        <Text style={styles.emptyText}>No chat room yet</Text>
        <Text style={styles.emptySubtext}>Your therapist will start a conversation</Text>
      </View>
    );
  }

  return <ChatRoom roomId={therapistRoom.id} title={therapistRoom.participant_name} />;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  loader: { flex: 1 },
  messageList: { padding: Spacing.md, paddingBottom: Spacing.sm },
  bubble: { maxWidth: '78%', borderRadius: Radius.lg, padding: Spacing.sm, marginBottom: Spacing.sm },
  bubbleMine: { alignSelf: 'flex-end', backgroundColor: Colors.primary, borderBottomRightRadius: 4 },
  bubbleOther: { alignSelf: 'flex-start', backgroundColor: Colors.surface, borderBottomLeftRadius: 4, shadowColor: Colors.shadow, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 1, shadowRadius: 4, elevation: 1 },
  senderName: { ...Typography.caption, color: Colors.textSecondary, marginBottom: 2 },
  bubbleText: { ...Typography.body, color: Colors.text },
  bubbleTextMine: { color: Colors.textOnPrimary },
  bubbleTime: { ...Typography.caption, color: Colors.textMuted, textAlign: 'right', marginTop: 2 },
  bubbleTimeMine: { color: 'rgba(255,255,255,0.6)' },
  typingIndicator: { paddingHorizontal: Spacing.md, paddingVertical: 4 },
  typingText: { ...Typography.bodySmall, color: Colors.textMuted, fontStyle: 'italic' },
  inputRow: {
    flexDirection: 'row', alignItems: 'flex-end', gap: Spacing.sm,
    padding: Spacing.sm, paddingHorizontal: Spacing.md,
    backgroundColor: Colors.surface, borderTopWidth: 1, borderTopColor: Colors.border,
  },
  input: {
    flex: 1, ...Typography.body, color: Colors.text,
    backgroundColor: Colors.surfaceAlt, borderRadius: Radius.xl,
    paddingHorizontal: Spacing.md, paddingVertical: 10, maxHeight: 120,
  },
  sendBtn: {
    width: 42, height: 42, borderRadius: 21, backgroundColor: Colors.accent,
    alignItems: 'center', justifyContent: 'center',
  },
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.background },
  emptyText: { ...Typography.h4, color: Colors.textMuted, marginTop: Spacing.md },
  emptySubtext: { ...Typography.body, color: Colors.textMuted, marginTop: 4, textAlign: 'center', paddingHorizontal: Spacing.xl },
});
