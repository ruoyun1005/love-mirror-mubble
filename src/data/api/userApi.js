import * as supabaseProfile from '../../api/profile';
import * as supabaseQuiz from '../../api/quiz';
import { PERSONA_REPORTS } from '../content/personaReports';
import { emitDataChange } from './syncBus';
import { getOutfit } from './wardrobeApi';

async function resolvePrimaryPersona(primaryTagCode) {
  let resolvedCode = primaryTagCode || null;

  // 若資料庫 profile.primary_ptag_id 為 null，從已解鎖人格中取最近解鎖的一筆作為代表
  if (!resolvedCode) {
    try {
      const unlocked = await supabaseQuiz.listUnlockedPersonas();
      if (unlocked.length > 0) {
        resolvedCode = unlocked[unlocked.length - 1].code;
      }
    } catch {
      resolvedCode = null;
    }
  }

  if (!resolvedCode) {
    return {
      personaTagId: null,
      personaId: null,
      personaName: null,
      outfit: {},
    };
  }

  const report = PERSONA_REPORTS[resolvedCode];
  let outfit = {};
  try {
    outfit = await getOutfit(resolvedCode);
  } catch {
    outfit = {};
  }

  return {
    personaTagId: resolvedCode,
    personaId: report?.personaId || null,
    personaName: report?.name || null,
    outfit,
  };
}

function buildEmptyMe() {
  return {
    id: '',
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
 * 取得目前登入者資料（從 Supabase profile、gets、equips 讀取）
 */
export async function getMe() {
  const profile = await supabaseProfile.getMe();
  if (!profile) {
    return buildEmptyMe();
  }

  const primary = await resolvePrimaryPersona(profile.primary_ptag_code);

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
  emitDataChange('profile');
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

  emitDataChange('profile');
  return getMe();
}

/**
 * 取得目前使用者的泡泡幣收支紀錄（從 Supabase coin_ledger 表讀取，最新在前）
 * @param {number} [limit=20]
 */
export async function listCoinLedger(limit = 20) {
  const rows = await supabaseProfile.listCoinLedger(limit);
  return rows.map((entry) => ({
    id: String(entry.ledger_id),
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
