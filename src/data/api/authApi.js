// 之後改用 supabase.auth.signUp / signInWithPassword / signOut / getSession
import {
  getSessionSync,
  isValidEmail,
  loginAccountInMock,
  logoutAccountInMock,
  mockDelay,
  normalizeEmail,
  registerAccountInMock,
} from '../mock/mockBackend';

const MIN_PASSWORD_LENGTH = 6;

/**
 * 註冊新帳號（建立全新空帳號並產生 UUID，設定登入狀態）
 * 密碼僅存在 localStorage 假後端供展示，之後改用 supabase.auth.signUp
 * @param {{ email: string, password: string }} credentials
 * @returns {Promise<{ userId: string, email: string, isNew: true }>}
 */
export async function register({ email, password }) {
  // TODO: 之後改用 supabase.auth.signUp({ email, password })
  await mockDelay(300, 500);
  const normalized = normalizeEmail(email);
  if (!isValidEmail(normalized)) {
    throw new Error('請輸入正確的 Email');
  }
  if (!password || password.length < MIN_PASSWORD_LENGTH) {
    throw new Error(`密碼至少需要 ${MIN_PASSWORD_LENGTH} 個字元`);
  }
  return registerAccountInMock({ email: normalized, password });
}

/**
 * 登入既有帳號（內建示範帳號：demo@test.com / demo1234）
 * 模仿 Supabase Auth：帳號不存在或密碼錯誤一律回傳「Email 或密碼不正確」
 * @param {{ email: string, password: string }} credentials
 * @returns {Promise<{ userId: string, email: string, isNew: false, profileComplete: boolean }>}
 */
export async function login({ email, password }) {
  // TODO: 之後改用 supabase.auth.signInWithPassword({ email, password })
  await mockDelay(300, 500);
  const normalized = normalizeEmail(email);
  if (!isValidEmail(normalized)) {
    throw new Error('請輸入正確的 Email');
  }
  if (!password || password.length < MIN_PASSWORD_LENGTH) {
    throw new Error(`密碼至少需要 ${MIN_PASSWORD_LENGTH} 個字元`);
  }
  return loginAccountInMock({ email: normalized, password });
}

/**
 * 登出目前帳號（清除登入狀態，保留各帳號資料）
 * @returns {Promise<void>}
 */
export async function logout() {
  // TODO: 之後改用 supabase.auth.signOut()
  await mockDelay(150, 250);
  logoutAccountInMock();
}

/**
 * 取得目前登入狀態
 * @returns {{ userId: string, email: string } | null}
 */
export function getSession() {
  // TODO: 之後改用 supabase.auth.getSession()
  return getSessionSync();
}
