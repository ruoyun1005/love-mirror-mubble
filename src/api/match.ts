import { supabase } from './supabaseClient';
import { ageFrom, fail, requireUserId } from './helpers';
import type { friend, invite, invite_status, recommendation, recommendation_section } from './types';

/**
 * 首頁推薦：依兩人共同做過的測驗，平均契合分數
 * section = 'best'（最適配，門檻 80）或 'interested'（可能感興趣，門檻 50）
 * rpc：get_recommendations(p_section text, p_limit int)
 *   RETURNS TABLE (user_id uuid, username text, photo text, bio text, location text,
 *                  birthdate date, score int, shared_quiz_count int, tags jsonb)
 *   tags = [{ "code": "...", "per_tagname": "..." }, ...]
 */
export async function getRecommendations(
  section: recommendation_section,
  limit = 10,
): Promise<recommendation[]> {
  const { data, error } = await supabase.rpc('get_recommendations', { p_section: section, p_limit: limit });
  if (error) fail(error);
  return (data ?? []).map((r: any) => ({
    user_id: r.user_id,
    username: r.username,
    photo: r.photo ?? null,
    bio: r.bio ?? null,
    location: r.location,
    age: ageFrom(r.birthdate),
    score: r.score,
    shared_quiz_count: r.shared_quiz_count,
    tags: r.tags ?? [],
  }));
}

/**
 * 測驗結果頁：和這次測出的人格最契合的使用者
 * rpc：get_best_match_users(p_ptag_code text, p_limit int)，回傳欄位同 get_recommendations
 */
export async function getBestMatchUsers(ptagCode: string, limit = 5): Promise<recommendation[]> {
  const { data, error } = await supabase.rpc('get_best_match_users', { p_ptag_code: ptagCode, p_limit: limit });
  if (error) fail(error);
  return (data ?? []).map((r: any) => ({
    user_id: r.user_id,
    username: r.username,
    photo: r.photo ?? null,
    bio: r.bio ?? null,
    location: r.location,
    age: ageFrom(r.birthdate),
    score: r.score,
    shared_quiz_count: r.shared_quiz_count,
    tags: r.tags ?? [],
  }));
}

/**
 * 我和某人的契合分數（共同測驗的平均）；沒有共同測驗時回傳 null
 * rpc：get_compatibility(p_other_id uuid) RETURNS int
 */
export async function getCompatibility(otherUserId: string): Promise<number | null> {
  const { data, error } = await supabase.rpc('get_compatibility', { p_other_id: otherUserId });
  if (error) fail(error);
  return (data as number | null) ?? null;
}

/**
 * 發送邀請＋破冰留言；函數會檢查不是自己、沒有還在等回覆的邀請
 * rpc：send_match_request(p_receiver_id uuid, p_message text) RETURNS int（match_id）
 */
export async function sendMatchRequest(receiverId: string, message: string | null): Promise<number> {
  const { data, error } = await supabase.rpc('send_match_request', {
    p_receiver_id: receiverId,
    p_message: message,
  });
  if (error) fail(error);
  return data as number;
}

/**
 * 邀請匣：我收到的或我送出的邀請（含對方資料與契合分數）
 * rpc：list_my_invites(p_direction text)
 *   RETURNS TABLE (match_id int, partner_id uuid, partner_name text, partner_photo text,
 *                  partner_tag_code text, score int, status text,
 *                  icebreaker_message text, request_time timestamptz)
 */
export async function listInvites(direction: 'received' | 'sent'): Promise<invite[]> {
  const { data, error } = await supabase.rpc('list_my_invites', { p_direction: direction });
  if (error) fail(error);
  return (data ?? []).map((r: any) => ({
    match_id: r.match_id,
    direction,
    partner_id: r.partner_id,
    partner_name: r.partner_name,
    partner_photo: r.partner_photo ?? null,
    partner_tag_code: r.partner_tag_code ?? null,
    score: r.score ?? 0,
    status: String(r.status).toLowerCase() as invite_status,
    icebreaker_message: r.icebreaker_message ?? null,
    request_time: r.request_time,
  }));
}

/**
 * 單一邀請（配對成功頁用）
 */
export async function getInvite(matchId: number): Promise<{
  match_id: number;
  sender_id: string;
  receiver_id: string;
  status: invite_status;
  icebreaker_message: string | null;
  request_time: string;
} | null> {
  const { data, error } = await supabase
    .from('matchrequest')
    .select('match_id, sender_id, receiver_id, status, icebreaker_message, request_time')
    .eq('match_id', matchId)
    .maybeSingle();
  if (error) fail(error);
  if (!data) return null;
  return { ...data, status: String(data.status).toLowerCase() as invite_status } as any;
}

/**
 * 接受或拒絕邀請；接受時資料庫函數同時建立聊天室並發金幣
 * rpc：respond_match_request(p_match_id int, p_accept boolean) RETURNS int（room_id，拒絕時為 null）
 */
export async function respondMatchRequest(matchId: number, accept: boolean): Promise<number | null> {
  const { data, error } = await supabase.rpc('respond_match_request', {
    p_match_id: matchId,
    p_accept: accept,
  });
  if (error) fail(error);
  return (data as number | null) ?? null;
}

/**
 * 已配對的人（邀請狀態為 accepted，我是寄件人或收件人）
 */
export async function listFriends(): Promise<friend[]> {
  const userId = await requireUserId();
  const { data, error } = await supabase
    .from('matchrequest')
    .select(
      'match_id, sender_id, receiver_id, sender:profile!matchrequest_sender_id_fkey(user_id, username, photo), receiver:profile!matchrequest_receiver_id_fkey(user_id, username, photo)',
    )
    .eq('status', 'accepted')
    .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`);
  if (error) fail(error);

  return (data ?? []).map((m: any) => {
    const other = m.sender_id === userId ? m.receiver : m.sender;
    return {
      match_id: m.match_id,
      user_id: other.user_id,
      username: other.username,
      photo: other.photo ?? null,
    };
  });
}
