import { supabase } from './supabaseClient';
import { fail, requireUserId } from './helpers';
import type { coin_entry, my_profile } from './types';

// 個人檔案資料表的名稱（auth.ts 也會用到）
export const PROFILE_TABLE = 'profile';

// 建立或更新個人檔案時要送的欄位：user_id 由登入狀態決定，photo 之後接 Storage 再處理
export type ProfileInput = {
  user_name: string;
  gender: string;
  birthdate: string;
  location: string;
  bio: string | null;
};

/**
 * 儲存目前登入者的個人檔案
 * 第一次填寫時 profile 表還沒有這一列 → INSERT；之後再編輯 → UPDATE
 * upsert 會依 user_id 自動判斷要新增還是更新
 * （RLS 需要允許：INSERT 自己的列、UPDATE 自己的列）
 */
export async function saveMyProfile(input: ProfileInput): Promise<void> {
  const userId = await requireUserId();
  const { error } = await supabase
    .from(PROFILE_TABLE)
    .upsert({ user_id: userId, ...input }, { onConflict: 'user_id' });
  if (error) fail(error);
}

/**
 * 取得自己的個人檔案；還沒建立時回傳 null
 * SQL：SELECT * FROM profile WHERE user_id = <自己>;
 */
export async function getMe(): Promise<my_profile | null> {
  const userId = await requireUserId();
  const { data, error } = await supabase.from(PROFILE_TABLE).select('*').eq('user_id', userId).maybeSingle();
  if (error) fail(error);
  if (!data) return null;

  // 代表角色存的是 ptag_id，轉成前端用的代碼（第二階段才有 primary_ptag_id 欄位）
  let primaryCode: string | null = null;
  if (data.primary_ptag_id != null) {
    const { data: tag, error: tagError } = await supabase
      .from('per_tag')
      .select('code')
      .eq('ptag_id', data.primary_ptag_id)
      .maybeSingle();
    if (tagError) fail(tagError);
    primaryCode = tag?.code ?? null;
  }

  return {
    user_id: data.user_id,
    user_name: data.user_name,
    gender: data.gender,
    birthdate: data.birthdate,
    photo: data.photo ?? null,
    location: data.location,
    bio: data.bio ?? null,
    coins: data.coins ?? 0,
    primary_ptag_code: primaryCode,
  };
}

/**
 * 設定代表角色（只能選已解鎖的人格，由資料庫函數檢查）
 * rpc：set_primary_persona(p_ptag_code text) RETURNS void
 */
export async function setPrimaryPersona(ptagCode: string): Promise<void> {
  const { error } = await supabase.rpc('set_primary_persona', { p_ptag_code: ptagCode });
  if (error) fail(error);
}

/**
 * 金幣收支紀錄，新到舊（第二階段）
 * SQL：SELECT * FROM coin_ledger WHERE user_id = <自己> ORDER BY created_time DESC LIMIT n;
 */
export async function listCoinLedger(limit = 20): Promise<coin_entry[]> {
  const userId = await requireUserId();
  const { data, error } = await supabase
    .from('coin_ledger')
    .select('ledger_id, amount, reason, source_key, created_time')
    .eq('user_id', userId)
    .order('created_time', { ascending: false })
    .limit(limit);
  if (error) fail(error);
  return (data ?? []) as coin_entry[];
}
