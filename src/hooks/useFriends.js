import { useCallback, useEffect, useState } from 'react';
import { listFriends } from '../data/api/friendsApi';
import { subscribe } from '../data/mock/mockBackend';

/**
 * 讀取已配對好友列表
 */
export function useFriends() {
  const [status, setStatus] = useState('loading');
  const [friends, setFriends] = useState([]);
  const [error, setError] = useState('');

  const load = useCallback(async ({ silent = false } = {}) => {
    if (!silent) {
      setStatus('loading');
      setError('');
    }
    try {
      const data = await listFriends();
      setFriends(data);
      setStatus('ready');
    } catch (err) {
      setError(err?.message || '載入好友列表失敗');
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    load();
    return subscribe(() => {
      load({ silent: true });
    });
  }, [load]);

  return { status, friends, error, reload: load };
}
