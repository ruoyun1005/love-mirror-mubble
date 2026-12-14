import { useCallback, useEffect, useState } from 'react';
import { listQuizzes, listUnlockedPersonas } from '../data/api/quizApi';
import { subscribe } from '../data/mock/mockBackend';

/**
 * 讀取心理測驗總覽與已解鎖角色數
 */
export function useQuizzes() {
  const [status, setStatus] = useState('loading');
  const [quizzes, setQuizzes] = useState([]);
  const [unlockedCount, setUnlockedCount] = useState(0);
  const [error, setError] = useState('');

  const load = useCallback(async ({ silent = false } = {}) => {
    if (!silent) {
      setStatus('loading');
      setError('');
    }
    try {
      const [quizList, unlocked] = await Promise.all([
        listQuizzes(),
        listUnlockedPersonas(),
      ]);
      setQuizzes(quizList);
      setUnlockedCount(unlocked.unlockedPersonaIds.length);
      setStatus('ready');
    } catch (err) {
      setError(err?.message || '載入測驗失敗');
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    load();
    return subscribe(() => {
      load({ silent: true });
    });
  }, [load]);

  return { status, quizzes, unlockedCount, error, reload: load };
}
