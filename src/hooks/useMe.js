import { useCallback, useEffect, useState } from 'react';
import {
  getMe,
  setPrimaryPersona as setPrimaryPersonaApi,
  updateMe as updateMeApi,
} from '../data/api/userApi';
import { onDataChange } from '../data/api/syncBus';
import { subscribe } from '../data/mock/mockBackend';

/**
 * 讀取並訂閱目前登入者資料（含統一的金幣與代表角色＋穿搭）
 */
export function useMe() {
  const [status, setStatus] = useState('loading');
  const [user, setUser] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(async ({ silent = false } = {}) => {
    if (!silent) {
      setStatus('loading');
      setError('');
    }
    try {
      const me = await getMe();
      setUser(me);
      setStatus('ready');
    } catch (err) {
      setError(err?.message || '讀取使用者資料失敗');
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

  const updateMe = useCallback(async (patch) => {
    const updated = await updateMeApi(patch);
    setUser(updated);
    return updated;
  }, []);

  const setPrimaryPersona = useCallback(async (personaTagId) => {
    const updated = await setPrimaryPersonaApi(personaTagId);
    setUser(updated);
    return updated;
  }, []);

  return {
    status,
    user,
    coins: user?.coins ?? 0,
    primaryPersonaTagId: user?.primaryPersonaTagId ?? null,
    primaryPersonaId: user?.primaryPersonaId ?? null,
    primaryPersonaName: user?.primaryPersonaName ?? null,
    primaryOutfit: user?.primaryOutfit ?? {},
    error,
    reload: load,
    updateMe,
    setPrimaryPersona,
  };
}
