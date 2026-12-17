import * as supabaseProfile from '../../api/profile';
import {
  CURRENT_USER_ID,
  getState,
  getUserPrimaryPersona,
  mutateState,
} from '../mock/mockBackend';

function resolvePrimaryPersona(state, primaryTagCode) {
  if (primaryTagCode) {
    const tag = state.personaTags.find((t) => t.id === primaryTagCode);
    const outfit = {};
    for (const eq of state.equipped) {
      if (eq.userId === CURRENT_USER_ID && eq.personaTagId === primaryTagCode) {
        outfit[eq.slot] = eq.itemId;
      }
    }
    return {
      personaTagId: primaryTagCode,
      personaId: tag?.personaId || null,
      personaName: tag?.name || null,
      outfit,
    };
  }
  // 若資料庫尚未啟用 profile.primary_ptag_id（第二階段），暫時沿用本地同步的代表角色
  return getUserPrimaryPersona(state, CURRENT_USER_ID);
}

function buildEmptyMe() {
  return {
    id: CURRENT_USER_ID,
    name: '',
    gender: 'unspecified',
    birthDate: '',
    city: '',
    bio: '',
    photoUrl: null,
    coins: 0,
    age: null,
    primaryPersonaTagId: null,
    primaryPersonaId: null,
    primaryPersonaName: null,
    primaryOutfit: {},
  };
}

/**
 * 取得目前登入者資料（從 Supabase profile 表讀取）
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
 *   primaryPersonaTagId: string | null,
 *   primaryPersonaId: string | null,
 *   primaryPersonaName: string | null,
 *   primaryOutfit: Record<string, string>,
 * }>}
 */
export async function getMe() {
  const profile = await supabaseProfile.getMe();
  if (!profile) {
    return buildEmptyMe();
  }

  const state = getState();
  const primary = resolvePrimaryPersona(state, profile.primary_ptag_code);

  return {
    id: profile.user_id,
    name: profile.user_name || '',
    gender: profile.gender || 'unspecified',
    birthDate: profile.birthdate || '',
    city: profile.location || '',
    bio: profile.bio || '',
    photoUrl: profile.photo ?? null,
    coins: typeof profile.coins === 'number' ? profile.coins : 0,
    age: computeAge(profile.birthdate),
    primaryPersonaTagId: primary.personaTagId,
    primaryPersonaId: primary.personaId,
    primaryPersonaName: primary.personaName,
    primaryOutfit: primary.outfit,
  };
}

/**
 * 設定目前使用者的代表角色（透過 Supabase RPC set_primary_persona 驗證並更新）
 * @param {string} personaTagId
 */
export async function setPrimaryPersona(personaTagId) {
  await supabaseProfile.setPrimaryPersona(personaTagId);

  // 同步更新本地狀態，讓訂閱 mockBackend 的頁面即時刷新
  mutateState((s) => ({
    ...s,
    users: s.users.map((u) =>
      u.id === CURRENT_USER_ID ? { ...u, primaryPersonaTagId: personaTagId } : u,
    ),
  }));

  return getMe();
}

/**
 * 更新目前登入者的個人資料（寫入 Supabase profile 表）
 * @param {Partial<{ name: string, gender: string, birthDate: string, city: string, bio: string, photoUrl: string | null }>} patch
 */
export async function updateMe(patch) {
  const allowedKeys = ['name', 'gender', 'birthDate', 'city', 'bio', 'photoUrl'];
  const sanitized = {};
  for (const key of allowedKeys) {
    if (patch && patch[key] !== undefined) {
      sanitized[key] = patch[key];
    }
  }

  const existing = await supabaseProfile.getMe();
  const merged = {
    name: existing?.user_name || '',
    gender: existing?.gender || 'unspecified',
    birthDate: existing?.birthdate || '',
    city: existing?.location || '',
    bio: existing?.bio || '',
    ...sanitized,
  };

  await supabaseProfile.saveMyProfile({
    user_name: merged.name,
    gender: merged.gender,
    birthdate: merged.birthDate,
    location: merged.city,
    bio: merged.bio ? merged.bio : null,
  });

  // 其他未串接頁面仍訂閱假後端，同步更新本地狀態
  mutateState((s) => ({
    ...s,
    users: s.users.map((u) => (u.id === CURRENT_USER_ID ? { ...u, ...sanitized } : u)),
  }));

  return getMe();
}

/**
 * 取得目前使用者的泡泡幣收支紀錄（從 Supabase coin_ledger 表讀取，最新在前）
 * @param {number} [limit=20]
 * @returns {Promise<Array<{ id: string, userId: string, amount: number, reason: string, sourceKey: string | null, time: string }>>}
 */
export async function listCoinLedger(limit = 20) {
  const rows = await supabaseProfile.listCoinLedger(limit);
  return rows.map((entry) => ({
    id: String(entry.ledger_id),
    userId: CURRENT_USER_ID,
    amount: entry.amount,
    reason: entry.reason,
    sourceKey: entry.source_key ?? null,
    time: entry.created_time,
  }));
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
