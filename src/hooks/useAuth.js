import { useCallback, useEffect, useState } from 'react';
import {
  getSession,
  isProfileComplete,
  onAuthChange,
  login as loginApi,
  logout as logoutApi,
  register as registerApi,
} from '../data/api/authApi';

/**
 * 訂閱目前登入狀態並提供登入、註冊、登出操作
 * session 要等 Supabase 回應，所以有 loading：loading 為 true 時還不知道有沒有登入
 */
export function useAuth() {
  const [session, setSession] = useState(null);
  const [profileComplete, setProfileComplete] = useState(false);
  const [loading, setLoading] = useState(true);

  // 重新讀取登入狀態，以及 profile 是否已建立
  const refresh = useCallback(async () => {
    try {
      const s = await getSession();
      setSession(s);
      setProfileComplete(s ? await isProfileComplete(s.userId) : false);
    } catch {
      setSession(null);
      setProfileComplete(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh(); // 第一次載入
    return onAuthChange(refresh); // 之後登入、登出都會自動 refresh
  }, [refresh]);

  // 登入、註冊、登出成功後，Supabase 會觸發 onAuthChange → refresh
  const login = useCallback((credentials) => loginApi(credentials), []);
  const register = useCallback((credentials) => registerApi(credentials), []);
  const logout = useCallback(async () => {
    await logoutApi();
    setSession(null);
    setProfileComplete(false);
  }, []);

  return {
    session,
    account: session?.account || null,
    isAuthenticated: Boolean(session),
    profileComplete,
    loading,
    login,
    register,
    logout,
  };
}
