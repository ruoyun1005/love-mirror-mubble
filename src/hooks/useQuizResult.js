import { useCallback, useEffect, useState } from 'react';
import { getResult } from '../data/api/quizApi';
import { subscribe } from '../data/mock/mockBackend';

/**
 * 依 quizId 讀取測驗結果與推薦合拍對象
 */
export function useQuizResult(quizId) {
  const [status, setStatus] = useState('loading');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(
    async ({ silent = false } = {}) => {
      if (!silent) {
        setStatus('loading');
        setError('');
      }
      try {
        const data = await getResult(quizId);
        setResult(data);
        setStatus('ready');
      } catch (err) {
        setError(err?.message || '載入測驗結果失敗');
        setStatus('error');
      }
    },
    [quizId],
  );

  useEffect(() => {
    load();
    return subscribe(() => {
      load({ silent: true });
    });
  }, [load]);

  return { status, result, error, reload: load };
}
