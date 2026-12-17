import { supabase } from './supabaseClient';
import { ageFrom, fail } from './helpers';
import { listRooms } from './chat';
import type {
  friend,
  invite,
  invite_status,
  match_detail,
  match_response,
  recommendation,
  recommendation_section,
} from './types';

// get_recommendations、get_best_match_users 回傳的一列 → recommendation
function toRecommendation(r: any): recommendation {
  return {
    user_id: r.user_id,
    user_name: r.user_name ?? r.username,
    photo: r.photo ?? null,
    bio: r.bio ?? null,
    location: r.location,
    age: ageFrom(r.birthdate),
    score: r.score,
    shared_quiz_count: r.shared_quiz_count,
    primary_tag_code: r.primary_tag_code ?? null,
    tags: r.tags ?? [],
  };
}

/**
 * 首頁推薦：依兩人共同做過的測驗，平均契合分數
 * section = 'best'（最適配，門檻 80）或 'interested'（可能感興趣，門檻 50）
 * rpc：get_recommendations(p_section text, p_limit int)
 *   RETURNS TABLE (user_id uuid, user_name text, photo text, bio text, location text, birthdate date,
 *                  score int, shared_quiz_count int,
 *                  primary_tag_code text,   -- 對方的代表角色
 *                  tags jsonb)              -- [{ "code", "per_tagname", "quiz_code" }, ...]
 */
export async function getRecommendations(
  section: recommendation_section,
  limit = 10,
): Promise<recommendation[]> {
  const { data, error } = await supabase.rpc('get_recommendations', { p_section: section, p_limit: limit });
  if (error) fail(error);
  return (data ?? []).map(toRecommendation);
}

/**
 * 測驗結果頁：和這次測出的人格最契合的使用者
 * rpc：get_best_match_users(p_ptag_code text, p_limit int)，回傳欄位同 get_recommendations
 */
export async function getBestMatchUsers(ptagCode: string, limit = 5): Promise<recommendation[]> {
  const { data, error } = await supabase.rpc('get_best_match_users', { p_ptag_code: ptagCode, p_limit: limit });
  if (error) fail(error);
  return (data ?? []).map(toRecommendation);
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
 * 發送邀請＋破冰留言；函數會檢查不是自己、沒有還在等回覆的邀請、這個人格已解鎖
 * rpc：send_match_request(p_receiver_id uuid, p_ptag_code text, p_message text) RETURNS int（match_id）
 *   p_ptag_code：用哪個人格發起邀請，存進 matchrequest.ptag_id
 */
export async function sendMatchRequest(
  receiverId: string,
  ptagCode: string | null,
  message: string | null,
): Promise<number> {
  const { data, error } = await supabase.rpc('send_match_request', {
    p_receiver_id: receiverId,
    p_ptag_code: ptagCode,
    p_message: message,
  });
  if (error) fail(error);
  return data as number;
}

/**
 * 邀請匣：我收到的或我送出的邀請（含對方資料與契合分數）
 * rpc：list_my_invites(p_direction text)
 *   RETURNS TABLE (match_id int, partner_id uuid, partner_name text, partner_photo text,
 *                  partner_tag_code text,   -- 對方的代表角色
 *                  invite_tag_code text,    -- 這則邀請用哪個人格發起
 *                  score int, status text, icebreaker_message text, request_time timestamptz,
 *                  room_id int)             -- 已接受時的聊天室，其餘為 null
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
    invite_tag_code: r.invite_tag_code ?? null,
    score: r.score ?? 0,
    status: String(r.status).toLowerCase() as invite_status,
    icebreaker_message: r.icebreaker_message ?? null,
    request_time: r.request_time,
    room_id: r.room_id ?? null,
  }));
}

/**
 * 配對成功頁：一筆配對的完整資料（雙方角色、契合分數、聊天室、這次拿到的金幣）
 * rpc：get_match_detail(p_match_id int) RETURNS jsonb
 *   { "match_id", "room_id", "status", "is_sender_me",
 *     "partner_id", "partner_name", "partner_photo", "partner_tag_code",
 *     "my_tag_code", "score",
 *     "coins_earned": [{ "amount", "reason", "type" }] }   -- coin_ledger 裡 source_key = 'match:<id>' 的紀錄
 *   不是這筆配對的寄件人或收件人時回傳 null
 */
export async function getMatchDetail(matchId: number): Promise<match_detail | null> {
  const { data, error } = await supabase.rpc('get_match_detail', { p_match_id: matchId });
  if (error) fail(error);
  if (!data) return null;
  const r: any = data;
  return {
    match_id: r.match_id,
    room_id: r.room_id ?? null,
    status: String(r.status).toLowerCase() as invite_status,
    is_sender_me: Boolean(r.is_sender_me),
    partner_id: r.partner_id,
    partner_name: r.partner_name,
    partner_photo: r.partner_photo ?? null,
    partner_tag_code: r.partner_tag_code ?? null,
    my_tag_code: r.my_tag_code ?? null,
    score: r.score ?? 0,
    coins_earned: r.coins_earned ?? [],
  };
}

/**
 * 接受或拒絕邀請；接受時資料庫函數同時建立聊天室、雙方各發配對金幣、檢查成就
 * rpc：respond_match_request(p_match_id int, p_accept boolean) RETURNS jsonb
 *   { "room_id": 12,              -- 拒絕時為 null
 *     "coins_earned": [{ "amount", "reason", "type" }] }   -- 自己這次拿到的
 */
export async function respondMatchRequest(matchId: number, accept: boolean): Promise<match_response> {
  const { data, error } = await supabase.rpc('respond_match_request', {
    p_match_id: matchId,
    p_accept: accept,
  });
  if (error) fail(error);
  const r: any = data ?? {};
  return {
    room_id: r.room_id ?? null,
    coins_earned: r.coins_earned ?? [],
  };
}

/**
 * 已配對的人：配對成功一定有聊天室，所以直接由聊天列表整理
 */
export async function listFriends(): Promise<friend[]> {
  const rooms = await listRooms();
  return rooms.map((r) => ({
    match_id: r.match_id,
    room_id: r.room_id,
    user_id: r.partner_id,
    user_name: r.partner_name,
    photo: r.partner_photo,
    location: r.partner_location,
    partner_tag_code: r.partner_tag_code,
    matched_at: r.matched_at,
  }));
}
