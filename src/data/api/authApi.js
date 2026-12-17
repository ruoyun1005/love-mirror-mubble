import * as auth from '../../api/auth';
import {
  DEMO_ACCOUNT,
  getCurrentSession,
  switchMockAccount,
} from '../mock/mockBackend';

/**
 * 登入相關 API：轉接到 src/api/auth.ts（Supabase Auth）
 * 錯誤時 throw new Error(中文訊息)
 */

// 示範帳號：需先在 Supabase → Authentication → Users 建立，profile 表也要有一列
export const DEMO_EMAIL = DEMO_ACCOUNT;

// 其他頁面目前仍使用假資料（mockBackend）；登入後讓假後端切到同一個使用者（以 Supabase userId 隔離）
function syncMockAccount(session) {
  if (!session || !session.userId) {
    switchMockAccount(null);
    return;
  }
  const email = session.account || session.email || '';
  switchMockAccount({ userId: session.userId, email });
}

/**
 * 註冊新帳號（成功後直接是登入狀態，接著到 /create-profile 建立個人檔案）
 * @param {{ account: string, password: string }} credentials account 為 Email
 * @returns {Promise<{ account: string, isNew: true }>}
 */
export async function register({ account, password }) {
  const res = await auth.register((account || '').trim(), password);
  const session = await auth.getSession();
  syncMockAccount(session);
  return res;
}

/**
 * 登入既有帳號
 * @param {{ account: string, password: string }} credentials account 為 Email
 * @returns {Promise<{ account: string, isNew: false, profileComplete: boolean }>}
 */
export async function login({ account, password }) {
  const res = await auth.login((account || '').trim(), password);
  const session = await auth.getSession();
  syncMockAccount(session);
  return res;
}

/**
 * 登出
 * @returns {Promise<void>}
 */
export async function logout() {
  await auth.logout();
  switchMockAccount(null);
}

/**
 * 取得目前登入狀態（非同步，並確保 mockBackend 同步到同一個使用者）
 * @returns {Promise<{ account: string, userId: string } | null>}
 */
export async function getSession() {
  const session = await auth.getSession();
  const mockSession = getCurrentSession();
  if (session) {
    if (!mockSession || mockSession.userId !== session.userId) {
      syncMockAccount(session);
    }
  } else if (mockSession) {
    switchMockAccount(null);
  }
  return session;
}

/**
 * profile 表裡是否已有此使用者的個人檔案
 * @param {string} userId
 * @returns {Promise<boolean>}
 */
export function isProfileComplete(userId) {
  return auth.isProfileComplete(userId);
}

/**
 * 訂閱登入狀態變化
 * @param {() => void} callback
 * @returns {() => void} 取消訂閱
 */
export function onAuthChange(callback) {
  return auth.onAuthChange(callback);
}
