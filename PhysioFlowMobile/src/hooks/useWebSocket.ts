import { useEffect, useRef, useCallback } from 'react';
import { useDispatch } from 'react-redux';
import { tokenStorage } from '../services/api';
import { addMessage, setTyping } from '../store/chatSlice';

const WS_BASE = process.env.EXPO_PUBLIC_WS_URL || 'ws://localhost:8000';

export function useChatWebSocket(roomId: string | null) {
  const ws = useRef<WebSocket | null>(null);
  const dispatch = useDispatch();
  const reconnectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const connect = useCallback(async () => {
    if (!roomId) return;
    const token = await tokenStorage.getAccess();
    if (!token) return;

    const url = `${WS_BASE}/ws/chat/${roomId}/?token=${token}`;
    ws.current = new WebSocket(url);

    ws.current.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'message.received') {
        dispatch(addMessage({ roomId, message: data }));
      } else if (data.type === 'typing') {
        dispatch(setTyping({ roomId, userId: data.user_id, typing: data.typing }));
      }
    };

    ws.current.onerror = () => {};

    ws.current.onclose = () => {
      reconnectTimer.current = setTimeout(() => connect(), 3000);
    };
  }, [roomId, dispatch]);

  useEffect(() => {
    connect();
    return () => {
      if (reconnectTimer.current) clearTimeout(reconnectTimer.current);
      ws.current?.close();
    };
  }, [connect]);

  const sendMessage = useCallback((content: string) => {
    if (ws.current?.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify({ type: 'message.send', content }));
    }
  }, []);

  const sendTyping = useCallback((typing: boolean) => {
    if (ws.current?.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify({ type: typing ? 'typing.start' : 'typing.stop' }));
    }
  }, []);

  return { sendMessage, sendTyping };
}
