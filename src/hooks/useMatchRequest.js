import { useCallback, useEffect, useState } from 'react';
import { getRequestById } from '../data/api/invitesApi';

/**
 * 依 requestId 讀取配對成功頁資料（重整頁面不會遺失）
 */
export function useMatchRequest(requestId) {
  const [status, setStatus] = useState('loading');
  const [match, setMatch] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setStatus('loading');
    setError('');
    try {
      const data = await getRequestById(requestId);
      setMatch(data);
      setStatus('ready');
    } catch (err) {
      setError(err?.message || '找不到此配對資訊');
      setStatus('error');
    }
  }, [requestId]);

  useEffect(() => {
    load();
  }, [load]);

  return { status, match, error, reload: load };
}
