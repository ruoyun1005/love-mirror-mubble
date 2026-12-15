import { supabase } from './supabaseClient';
import type { my_profile } from './types';

// 個人檔案資料表的名稱（auth.ts 也會用到）
export const PROFILE_TABLE = 'profile';

// 建立或更新個人檔案時要送的欄位：user_id 由登入狀態決定，photo 之後接 Storage 再處理
export type ProfileInput = Omit<my_profile, 'user_id' | 'photo'>;

/**
 * 儲存目前登入者的個人檔案
 * 第一次填寫時 profile 表還沒有這一列 → INSERT；之後再編輯 → UPDATE
 * upsert 會依 user_id 自動判斷要新增還是更新
 * （RLS 需要允許：INSERT 自己的列、UPDATE 自己的列）
 */
export async function saveMyProfile(input: ProfileInput): Promise<void> {
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError) throw new Error(userError.message);
  if (!userData.user) throw new Error('尚未登入，無法儲存個人資料');

  const { error } = await supabase
    .from(PROFILE_TABLE)
    .upsert({ user_id: userData.user.id, ...input }, { onConflict: 'user_id' });
  if (error) throw new Error(error.message);
}
