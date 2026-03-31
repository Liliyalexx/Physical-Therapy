import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface ChatMessage {
  id: string;
  sender_id: string;
  sender_name: string;
  sender_avatar: string | null;
  content: string;
  created_at: string;
  is_read: boolean;
}

interface ChatState {
  rooms: Record<string, ChatMessage[]>;
  unreadCounts: Record<string, number>;
  activeRoomId: string | null;
  typingUsers: Record<string, string[]>;
}

const initialState: ChatState = {
  rooms: {},
  unreadCounts: {},
  activeRoomId: null,
  typingUsers: {},
};

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    setActiveRoom: (state, action: PayloadAction<string | null>) => {
      state.activeRoomId = action.payload;
    },
    addMessage: (state, action: PayloadAction<{ roomId: string; message: ChatMessage }>) => {
      const { roomId, message } = action.payload;
      if (!state.rooms[roomId]) state.rooms[roomId] = [];
      // Avoid duplicates
      if (!state.rooms[roomId].find(m => m.id === message.id)) {
        state.rooms[roomId].push(message);
      }
    },
    setMessages: (state, action: PayloadAction<{ roomId: string; messages: ChatMessage[] }>) => {
      state.rooms[action.payload.roomId] = action.payload.messages;
    },
    setUnreadCount: (state, action: PayloadAction<{ roomId: string; count: number }>) => {
      state.unreadCounts[action.payload.roomId] = action.payload.count;
    },
    setTyping: (state, action: PayloadAction<{ roomId: string; userId: string; typing: boolean }>) => {
      const { roomId, userId, typing } = action.payload;
      if (!state.typingUsers[roomId]) state.typingUsers[roomId] = [];
      if (typing) {
        if (!state.typingUsers[roomId].includes(userId)) {
          state.typingUsers[roomId].push(userId);
        }
      } else {
        state.typingUsers[roomId] = state.typingUsers[roomId].filter(id => id !== userId);
      }
    },
  },
});

export const { setActiveRoom, addMessage, setMessages, setUnreadCount, setTyping } = chatSlice.actions;
export default chatSlice.reducer;
