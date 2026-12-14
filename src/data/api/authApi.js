import {
  getSessionSync,
  loginAccountInMock,
  logoutAccountInMock,
  mockDelay,
  registerAccountInMock,
} from '../mock/mockBackend';

/**
 * 註冊新帳號（建立全新空帳號並設定登入狀態）
 * 密碼僅存在 localStorage 假後端供展示，之後改接真正的登入 API
 * @param {{ account: string, password: string }} credentials
 * @returns {Promise<{ account: string, isNew: true }>}
 */
export async function register({ account, password }) {
  // TODO: 之後改接真正的後端註冊 API（由資料庫負責人提供）
  await mockDelay(300, 500);
  const trimmed = (account || '').trim();
  if (!trimmed) {
    throw new Error('請輸入你的帳號');
  }
  if (!password || password.length < 4) {
    throw new Error('密碼至少需要 4 個字元');
  }
  return registerAccountInMock({ account: trimmed, password });
}

/**
 * 登入既有帳號（載入該帳號的資料並設定登入狀態）
 * 內建示範帳號：demo / 1234
 * 密碼僅存在 localStorage 假後端供展示，之後改接真正的登入 API
 * @param {{ account: string, password: string }} credentials
 * @returns {Promise<{ account: string, isNew: false, profileComplete: boolean }>}
 */
export async function login({ account, password }) {
  // TODO: 之後改接真正的後端登入 API（由資料庫負責人提供）
  await mockDelay(300, 500);
  const trimmed = (account || '').trim();
  if (!trimmed) {
    throw new Error('請輸入你的帳號');
  }
  if (!password || password.length < 4) {
    throw new Error('密碼至少需要 4 個字元');
  }
  return loginAccountInMock({ account: trimmed, password });
}

/**
 * 登出目前帳號（清除登入狀態，保留各帳號資料）
 * @returns {Promise<void>}
 */
export async function logout() {
  // TODO: 之後改接真正的後端登出 API
  await mockDelay(150, 250);
  logoutAccountInMock();
}

/**
 * 取得目前登入狀態
 * @returns {{ account: string } | null}
 */
export function getSession() {
  // TODO: 之後改接真正的 Session / Token 驗證 API
  return getSessionSync();
}
