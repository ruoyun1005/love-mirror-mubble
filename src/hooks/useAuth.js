import { useCallback, useEffect, useState } from 'react';
import {
  getSession,
  login as loginApi,
  logout as logoutApi,
  register as registerApi,
} from '../data/api/authApi';
import {
  CURRENT_USER_ID,
  getState,
  isCurrentProfileComplete,
  subscribe,
} from '../data/mock/mockBackend';

function readCurrentProfileName() {
  const me = getState().users.find((u) => u.id === CURRENT_USER_ID);
  return me?.name?.trim() || '';
}

/**
 * 訂閱目前登入狀態（{ userId, email }）並提供登入、註冊、登出操作
 */
export function useAuth() {
  const [session, setSession] = useState(() => getSession());
  const [profileComplete, setProfileComplete] = useState(() => isCurrentProfileComplete());
  const [profileName, setProfileName] = useState(() => readCurrentProfileName());

  useEffect(() => {
    return subscribe(() => {
      setSession(getSession());
      setProfileComplete(isCurrentProfileComplete());
      setProfileName(readCurrentProfileName());
    });
  }, []);

  const login = useCallback(async (credentials) => {
    const res = await loginApi(credentials);
    setSession(getSession());
    setProfileComplete(isCurrentProfileComplete());
    setProfileName(readCurrentProfileName());
    return res;
  }, []);

  const register = useCallback(async (credentials) => {
    const res = await registerApi(credentials);
    setSession(getSession());
    setProfileComplete(isCurrentProfileComplete());
    setProfileName(readCurrentProfileName());
    return res;
  }, []);

  const logout = useCallback(async () => {
    await logoutApi();
    setSession(null);
    setProfileComplete(false);
    setProfileName('');
  }, []);

  return {
    session,
    userId: session?.userId || null,
    email: session?.email || null,
    isAuthenticated: Boolean(session?.userId),
    profileComplete,
    profileName,
    login,
    register,
    logout,
  };
}
