import {
  CURRENT_USER_ID,
  getMockQueryMode,
  getState,
  getUserPrimaryPersona,
  mockDelay,
  mutateState,
} from '../mock/mockBackend';
import { saveMyProfile } from '../../api/profile';

function buildMeResponse(state, user) {
  const primary = getUserPrimaryPersona(state, CURRENT_USER_ID);
  return {
    ...user,
    age: computeAge(user.birthDate),
    primaryPersonaTagId: primary.personaTagId,
    primaryPersonaId: primary.personaId,
    primaryPersonaName: primary.personaName,
    primaryOutfit: primary.outfit,
  };
}

/**
 * 取得目前登入者資料
 * @returns {Promise<{
 *   id: string,
 *   name: string,
 *   gender: string,
 *   birthDate: string,
 *   city: string,
 *   bio: string,
 *   photoUrl: string | null,
 *   coins: number,
 *   age: number | null,
 * }>}
 */
export async function getMe() {
  // TODO: 之後改成呼叫資料庫（讀取目前登入者的 users 紀錄）
  await mockDelay(300, 500);

  if (getMockQueryMode() === 'error') {
    throw new Error('暫時無法取得使用者資料，請稍後再試。');
  }

  const state = getState();
  const user = state.users.find((u) => u.id === CURRENT_USER_ID);
  if (!user) {
    throw new Error('找不到目前登入的使用者資料。');
  }

  return buildMeResponse(state, user);
}

/**
 * 設定目前使用者的代表角色（必須為已解鎖的人格，否則 throw）
 * @param {string} personaTagId
 */
export async function setPrimaryPersona(personaTagId) {
  // TODO: 之後改成呼叫資料庫（驗證 gets 已解鎖後更新 user.primary_persona_tag_id）
  await mockDelay(200, 400);

  if (getMockQueryMode() === 'error') {
    throw new Error('更新代表角色失敗，請稍後再試。');
  }

  const state = getState();
  const isUnlocked = state.quizResults.some(
    (r) => r.userId === CURRENT_USER_ID && r.personaTagId === personaTagId,
  );
  if (!isUnlocked) {
    throw new Error('只能選擇已解鎖的人格作為代表角色。');
  }

  mutateState((s) => ({
    ...s,
    users: s.users.map((u) =>
      u.id === CURRENT_USER_ID ? { ...u, primaryPersonaTagId: personaTagId } : u,
    ),
  }));

  const nextState = getState();
  const updated = nextState.users.find((u) => u.id === CURRENT_USER_ID);
  return buildMeResponse(nextState, updated);
}

/**
 * 更新目前登入者的個人資料
 * @param {Partial<{ name: string, gender: string, birthDate: string, city: string, bio: string, photoUrl: string | null }>} patch
 */
export async function updateMe(patch) {
  // TODO: 之後改成呼叫資料庫（更新目前登入者的 users 紀錄）
  await mockDelay(300, 500);

  if (getMockQueryMode() === 'error') {
    throw new Error('儲存個人資料失敗，請稍後再試。');
  }

  const allowedKeys = ['name', 'gender', 'birthDate', 'city', 'bio', 'photoUrl'];
  const sanitized = {};
  for (const key of allowedKeys) {
    if (patch && patch[key] !== undefined) {
      sanitized[key] = patch[key];
    }
  }

  // 先算出更新後的完整資料，寫進 Supabase 的 profile 表（第一次會新增，之後是更新）
  const current = getState().users.find((u) => u.id === CURRENT_USER_ID) || {};
  const merged = { ...current, ...sanitized };
  await saveMyProfile({
    user_name: merged.name,
    gender: merged.gender,
    birthdate: merged.birthDate,
    location: merged.city,
    bio: merged.bio ? merged.bio : null,
  });

  // 其他頁面目前還讀假資料，所以假後端也同步更新
  mutateState((s) => ({
    ...s,
    users: s.users.map((u) => (u.id === CURRENT_USER_ID ? { ...u, ...sanitized } : u)),
  }));

  const nextState = getState();
  const updated = nextState.users.find((u) => u.id === CURRENT_USER_ID);
  return buildMeResponse(nextState, updated);
}

/**
 * 取得目前使用者的泡泡幣收支紀錄（最新在前，預設最近 20 筆）
 * @param {number} [limit=20]
 * @returns {Promise<Array<{ id: string, userId: string, amount: number, reason: string, sourceKey: string | null, time: string }>>}
 */
export async function listCoinLedger(limit = 20) {
  // TODO: 之後改成呼叫資料庫（查詢 coin_ledger 表 where user_id = me order by time desc limit N）
  await mockDelay(200, 350);

  if (getMockQueryMode() === 'error') {
    throw new Error('暫時無法載入泡泡幣紀錄，請稍後再試。');
  }

  const ledger = Array.isArray(getState().coinLedger) ? getState().coinLedger : [];
  return ledger
    .filter((entry) => entry.userId === CURRENT_USER_ID)
    .sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime())
    .slice(0, limit);
}

function computeAge(birthDate) {
  if (!birthDate) return null;
  const birth = new Date(birthDate);
  if (Number.isNaN(birth.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
    age -= 1;
  }
  return age;
}
