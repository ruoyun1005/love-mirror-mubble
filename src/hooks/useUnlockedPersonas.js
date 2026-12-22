import { useCallback, useEffect, useState } from 'react';
import { listUnlockedPersonas } from '../data/api/quizApi';
import { onDataChange } from '../data/api/syncBus';
import { subscribe } from '../data/mock/mockBackend';

/**
 * 讀取目前使用者已解鎖的人格清單（圖鑑、我的頁面共用）
 */
export function useUnlockedPersonas() {
  const [status, setStatus] = useState('loading');
  const [unlockedPersonaIds, setUnlockedPersonaIds] = useState([]);
  const [unlockedTags, setUnlockedTags] = useState([]);
  const [error, setError] = useState('');

  const load = useCallback(async ({ silent = false } = {}) => {
    if (!silent) {
      setStatus('loading');
      setError('');
    }
    try {
      const data = await listUnlockedPersonas();
      setUnlockedPersonaIds(data.unlockedPersonaIds);
      setUnlockedTags(data.unlockedTags);
      setStatus('ready');
    } catch (err) {
      setError(err?.message || '載入已解鎖角色失敗');
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    load();
    const unsubMock = subscribe(() => {
      load({ silent: true });
    });
    const unsubData = onDataChange(() => {
      load({ silent: true });
    });
    return () => {
      unsubMock();
      unsubData();
    };
  }, [load]);

  return { status, unlockedPersonaIds, unlockedTags, error, reload: load };
}
