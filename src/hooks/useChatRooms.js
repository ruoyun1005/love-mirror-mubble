import { useCallback, useEffect, useState } from 'react';
import { listRooms } from '../data/api/chatApi';
import { subscribe } from '../data/mock/mockBackend';

/**
 * 讀取私密聊天室列表（訂閱假後端自動更新）
 */
export function useChatRooms() {
  const [status, setStatus] = useState('loading');
  const [rooms, setRooms] = useState([]);
  const [error, setError] = useState('');

  const load = useCallback(async ({ silent = false } = {}) => {
    if (!silent) {
      setStatus('loading');
      setError('');
    }
    try {
      const data = await listRooms();
      setRooms(data);
      setStatus('ready');
    } catch (err) {
      setError(err?.message || '載入聊天室列表失敗');
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    load();
    return subscribe(() => {
      load({ silent: true });
    });
  }, [load]);

  return { status, rooms, error, reload: load };
}
