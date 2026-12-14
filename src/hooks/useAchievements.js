import { useCallback, useEffect, useState } from 'react';
import { listAchievements } from '../data/api/achievementsApi';
import { subscribe } from '../data/mock/mockBackend';

/**
 * 讀取並訂閱成就清單與達成狀態
 */
export function useAchievements() {
  const [status, setStatus] = useState('loading');
  const [achievements, setAchievements] = useState([]);
  const [error, setError] = useState('');

  const load = useCallback(async ({ silent = false } = {}) => {
    if (!silent) {
      setStatus('loading');
      setError('');
    }
    try {
      const data = await listAchievements();
      setAchievements(data);
      setStatus('ready');
    } catch (err) {
      setError(err?.message || '載入成就失敗');
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    load();
    return subscribe(() => {
      load({ silent: true });
    });
  }, [load]);

  return {
    status,
    achievements,
    error,
    reload: load,
  };
}
