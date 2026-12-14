import { useCallback, useEffect, useState } from 'react';
import {
  clearMySkips,
  fetchRecommendations,
  sendInvite as sendInviteApi,
  skipCandidate as skipCandidateApi,
} from '../data/api/recommendationsApi';
import { subscribe } from '../data/mock/mockBackend';

/**
 * 管理探索頁推薦名單的資料流，只透過 recommendationsApi 存取資料，
 * 並訂閱 mockBackend 讓測驗／模擬面板變動時自動同步。
 */
export function useRecommendations({ initialCandidates } = {}) {
  const hasOverride = Array.isArray(initialCandidates);
  const [status, setStatus] = useState(hasOverride ? 'ready' : 'loading');
  const [candidates, setCandidates] = useState(hasOverride ? initialCandidates : []);
  const [errorMessage, setErrorMessage] = useState('');

  const load = useCallback(
    async ({ resetMock = false, silent = false } = {}) => {
      if (hasOverride) {
        setCandidates(initialCandidates);
        setStatus('ready');
        setErrorMessage('');
        return;
      }

      if (resetMock) {
        clearMySkips();
      }

      if (!silent) {
        setStatus('loading');
        setErrorMessage('');
      }

      try {
        const result = await fetchRecommendations();
        if (result.noQuiz) {
          setCandidates([]);
          setStatus('noQuiz');
        } else {
          setCandidates(result.candidates);
          setStatus('ready');
        }
      } catch (err) {
        setCandidates([]);
        setErrorMessage(err?.message || '載入推薦失敗，請稍後再試。');
        setStatus('error');
      }
    },
    [hasOverride, initialCandidates],
  );

  useEffect(() => {
    load();
    if (hasOverride) return undefined;
    return subscribe(() => {
      load({ silent: true });
    });
  }, [load, hasOverride]);

  const skip = useCallback(
    async (candidateId) => {
      if (!hasOverride) {
        await skipCandidateApi(candidateId);
      }
      setCandidates((prev) => prev.filter((item) => item.id !== candidateId));
    },
    [hasOverride],
  );

  const sendInvite = useCallback(
    async (candidateId, payload) => {
      if (!hasOverride) {
        await sendInviteApi(candidateId, payload);
      }
      setCandidates((prev) => prev.filter((item) => item.id !== candidateId));
    },
    [hasOverride],
  );

  return {
    status,
    candidates,
    errorMessage,
    reload: load,
    skip,
    sendInvite,
  };
}
