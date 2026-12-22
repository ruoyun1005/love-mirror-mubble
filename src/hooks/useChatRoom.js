import { useCallback, useEffect, useState } from 'react';
import {
  getRoom,
  listMessages,
  sendMessage as sendMessageApi,
  subscribeMessages,
} from '../data/api/chatApi';

/**
 * 讀取單一聊天室資訊與歷史訊息，並透過 Supabase Realtime 訂閱新訊息
 */
export function useChatRoom(roomId) {
  const [status, setStatus] = useState('loading');
  const [room, setRoom] = useState(null);
  const [messages, setMessages] = useState([]);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  const load = useCallback(
    async ({ silent = false } = {}) => {
      if (!roomId) {
        setStatus('error');
        setError('缺少聊天室 ID');
        return;
      }
      if (!silent) {
        setStatus('loading');
        setError('');
      }
      try {
        const [roomInfo, msgList] = await Promise.all([
          getRoom(roomId),
          listMessages(roomId),
        ]);
        setRoom(roomInfo);
        setMessages(msgList);
        setStatus('ready');
      } catch (err) {
        setError(err?.message || '載入聊天室失敗');
        setStatus('error');
      }
    },
    [roomId],
  );

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!roomId) return undefined;
    return subscribeMessages(roomId, (incoming) => {
      setMessages((prev) =>
        prev.some((m) => m.id === incoming.id) ? prev : [...prev, incoming],
      );
    });
  }, [roomId]);

  const sendMessage = useCallback(
    async (text) => {
      if (!roomId || sending) return null;
      setSending(true);
      try {
        const msg = await sendMessageApi(roomId, text);
        setMessages((prev) =>
          prev.some((m) => m.id === msg.id) ? prev : [...prev, msg],
        );
        return msg;
      } finally {
        setSending(false);
      }
    },
    [roomId, sending],
  );

  return {
    status,
    room,
    messages,
    error,
    sending,
    reload: load,
    sendMessage,
  };
}
