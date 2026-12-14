import { useCallback, useEffect, useState } from 'react';
import {
  getSession,
  login as loginApi,
  logout as logoutApi,
  register as registerApi,
} from '../data/api/authApi';
import { isCurrentProfileComplete, subscribe } from '../data/mock/mockBackend';

/**
 * 訂閱目前登入狀態並提供登入、註冊、登出操作
 */
export function useAuth() {
  const [session, setSession] = useState(() => getSession());
  const [profileComplete, setProfileComplete] = useState(() => isCurrentProfileComplete());

  useEffect(() => {
    return subscribe(() => {
      setSession(getSession());
      setProfileComplete(isCurrentProfileComplete());
    });
  }, []);

  const login = useCallback(async (credentials) => {
    const res = await loginApi(credentials);
    setSession(getSession());
    setProfileComplete(isCurrentProfileComplete());
    return res;
  }, []);

  const register = useCallback(async (credentials) => {
    const res = await registerApi(credentials);
    setSession(getSession());
    setProfileComplete(isCurrentProfileComplete());
    return res;
  }, []);

  const logout = useCallback(async () => {
    await logoutApi();
    setSession(null);
    setProfileComplete(false);
  }, []);

  return {
    session,
    account: session?.account || null,
    isAuthenticated: Boolean(session?.account),
    profileComplete,
    login,
    register,
    logout,
  };
}
