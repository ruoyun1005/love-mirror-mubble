import { supabase } from './supabaseClient';
import { PROFILE_TABLE } from './profile';

// Supabase 回傳英文錯誤 → 翻成中文
// 登入頁靠訊息裡有沒有「帳號」兩個字，決定錯誤顯示在帳號欄還是密碼欄
function toChineseError(message: string): string {
  if (message.includes('Invalid login credentials')) return '帳號或密碼不正確';
  if (message.includes('User already registered')) return '這個帳號已經被註冊了';
  if (message.includes('Password should be at least')) return '密碼至少需要 6 個字元';
  if (message.toLowerCase().includes('email')) return '帳號必須是正確的 Email 格式';
  return message;
}

// profile 表裡有沒有自己這一列 = 有沒有填完個人資料
// SQL：SELECT user_id FROM profile WHERE user_id = <userId>;
export async function isProfileComplete(userId: string): Promise<boolean> {
  const { data, error } = await supabase
    .from(PROFILE_TABLE)
    .select('user_id')
    .eq('user_id', userId)
    .maybeSingle(); // 查不到回 null，不會當成錯誤
  if (error) throw new Error(error.message);
  return data !== null;
}

// 註冊：在 auth.users 建立帳號（profile 之後在 create-profile 頁建立）
export async function register(account: string, password: string) {
  const { data, error } = await supabase.auth.signUp({ email: account, password });
  if (error) throw new Error(toChineseError(error.message));
  // 有關掉 Confirm email 的話，註冊完就會有 session（直接是登入狀態）
  if (!data.session) throw new Error('註冊成功但沒有自動登入，請確認已關閉 Confirm email');
  return { account, isNew: true };
}

// 登入：驗證帳密，再查 profile 決定要去 /explore 還是 /create-profile
export async function login(account: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({ email: account, password });
  if (error) throw new Error(toChineseError(error.message));
  const profileComplete = await isProfileComplete(data.user.id);
  return { account, isNew: false, profileComplete };
}

export async function logout() {
  const { error } = await supabase.auth.signOut();
  if (error) throw new Error(error.message);
}

// 讀取目前的登入狀態（重新整理頁面後，supabase-js 會從瀏覽器取回 session）
export async function getSession() {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw new Error(error.message);
  const s = data.session;
  return s ? { account: s.user.email ?? '', userId: s.user.id } : null;
}

// 登入或登出時通知呼叫者；回傳取消訂閱的函式
export function onAuthChange(callback: () => void) {
  const { data } = supabase.auth.onAuthStateChange(() => {
    // 不能在這個 callback 裡直接 await 其他 supabase 呼叫，可能會卡住；
    // 用 setTimeout 延到下一輪再執行
    setTimeout(callback, 0);
  });
  return () => data.subscription.unsubscribe();
}
