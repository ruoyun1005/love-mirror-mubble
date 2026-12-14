import { useCallback, useEffect, useState } from 'react';
import {
  getRoom,
  listMessages,
  sendMessage as sendMessageApi,
} from '../data/api/chatApi';
import { subscribe } from '../data/mock/mockBackend';

/**
 * 讀取單一聊天室資訊與歷史訊息（依網址 roomId，重整不遺失）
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
    return subscribe(() => {
      load({ silent: true });
    });
  }, [load]);

  const sendMessage = useCallback(
    async (text) => {
      if (!roomId || sending) return null;
      setSending(true);
      try {
        const msg = await sendMessageApi(roomId, text);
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
