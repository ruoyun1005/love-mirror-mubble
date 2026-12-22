import { useCallback, useEffect, useState } from 'react';
import { listCoinLedger } from '../data/api/userApi';
import { onDataChange } from '../data/api/syncBus';

/**
 * 讀取並訂閱目前使用者的泡泡幣收支紀錄（預設最近 20 筆）
 */
export function useCoinLedger(limit = 20) {
  const [status, setStatus] = useState('loading');
  const [entries, setEntries] = useState([]);
  const [error, setError] = useState('');

  const load = useCallback(
    async ({ silent = false } = {}) => {
      if (!silent) {
        setStatus('loading');
        setError('');
      }
      try {
        const data = await listCoinLedger(limit);
        setEntries(data);
        setStatus('ready');
      } catch (err) {
        setError(err?.message || '載入泡泡幣紀錄失敗');
        setStatus('error');
      }
    },
    [limit],
  );

  useEffect(() => {
    load();
    return onDataChange(() => {
      load({ silent: true });
    });
  }, [load]);

  return {
    status,
    entries,
    error,
    reload: load,
  };
}
