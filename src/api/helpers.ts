import { supabase } from './supabaseClient';

/**
 * src/api 內部共用的小工具，頁面不要直接用
 */

// Supabase 回傳的 error 一律轉成 Error 丟出去，頁面用 try/catch 顯示 error.message
export function fail(error: { message: string }): never {
  throw new Error(error.message);
}

// 目前登入者的 uuid；沒登入就丟錯
// （寫入資料時 RLS 也會用 auth.uid() 檢查，這裡是讓查詢可以只篩自己的資料）
export async function requireUserId(): Promise<string> {
  const { data, error } = await supabase.auth.getSession();
  if (error) fail(error);
  const id = data.session?.user.id;
  if (!id) throw new Error('尚未登入');
  return id;
}

// 由生日算年齡；沒有生日就是 null
export function ageFrom(birthdate: string | null): number | null {
  if (!birthdate) return null;
  const b = new Date(birthdate);
  const now = new Date();
  let age = now.getFullYear() - b.getFullYear();
  const beforeBirthday =
    now.getMonth() < b.getMonth() || (now.getMonth() === b.getMonth() && now.getDate() < b.getDate());
  if (beforeBirthday) age -= 1;
  return age;
}

// 人格代碼 → ptag_id（少數需要用流水號篩選的地方才用）
export async function ptagIdByCode(code: string): Promise<number> {
  const { data, error } = await supabase.from('per_tag').select('ptag_id').eq('code', code).maybeSingle();
  if (error) fail(error);
  if (!data) throw new Error(`找不到人格：${code}`);
  return data.ptag_id as number;
}
