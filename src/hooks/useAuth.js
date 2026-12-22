import { useCallback, useEffect, useState } from 'react';
import {
  getSession,
  isProfileComplete,
  onAuthChange,
  login as loginApi,
  logout as logoutApi,
  register as registerApi,
} from '../data/api/authApi';
import { getMe as getSupabaseMe } from '../api/profile';
import { CURRENT_USER_ID, getState, subscribe } from '../data/mock/mockBackend';

function readCurrentProfileName() {
  const me = getState().users.find((u) => u.id === CURRENT_USER_ID);
  return me?.name?.trim() || '';
}

/**
 * 訂閱目前登入狀態並提供登入、註冊、登出操作
 * session 要等 Supabase 回應，所以有 loading：loading 為 true 時還不知道有沒有登入
 */
export function useAuth() {
  const [session, setSession] = useState(null);
  const [profileComplete, setProfileComplete] = useState(false);
  const [profileName, setProfileName] = useState(() => readCurrentProfileName());
  const [loading, setLoading] = useState(true);

  // 重新讀取登入狀態，以及 profile 是否已建立與暱稱
  const refresh = useCallback(async () => {
    try {
      const s = await getSession();
      setSession(s);
      if (!s) {
        setProfileComplete(false);
        setProfileName('');
        return;
      }
      try {
        const me = await getSupabaseMe();
        setProfileComplete(Boolean(me));
        setProfileName(me?.user_name?.trim() || '');
      } catch {
        setProfileComplete(await isProfileComplete(s.userId));
        setProfileName(readCurrentProfileName());
      }
    } catch {
      setSession(null);
      setProfileComplete(false);
      setProfileName('');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh(); // 第一次載入
    const unsubAuth = onAuthChange(refresh); // 之後登入、登出都會自動 refresh
    const unsubMock = subscribe(() => {
      setProfileName(readCurrentProfileName());
    });
    return () => {
      unsubAuth();
      unsubMock();
    };
  }, [refresh]);

  // 登入、註冊、登出成功後，Supabase 會觸發 onAuthChange → refresh
  const login = useCallback((credentials) => loginApi(credentials), []);
  const register = useCallback((credentials) => registerApi(credentials), []);
  const logout = useCallback(async () => {
    await logoutApi();
    setSession(null);
    setProfileComplete(false);
    setProfileName('');
  }, []);

  return {
    session,
    account: session?.account || null,
    email: session?.account || null,
    userId: session?.userId || null,
    isAuthenticated: Boolean(session),
    profileComplete,
    profileName,
    loading,
    login,
    register,
    logout,
  };
}
