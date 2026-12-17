import { supabase } from './supabaseClient';
import { fail, requireUserId } from './helpers';
import type { chat_preview, message } from './types';

function toMessage(m: any): message {
  return {
    message_id: m.message_id,
    message_text: m.message_text,
    send_time: m.send_time,
    user_id: m.user_id,
    room_id: m.room_id,
  };
}

/**
 * 聊天列表：我的聊天室，含對方資料、契合分數、最後一則訊息，依最後訊息時間新到舊
 * rpc：list_my_rooms()
 *   RETURNS TABLE (room_id int, match_id int,
 *                  partner_id uuid, partner_name text, partner_photo text, partner_location text,
 *                  partner_tag_code text,   -- 對方的代表角色
 *                  score int,
 *                  matched_at timestamptz,  -- chatroom.created_time
 *                  last_message text, last_message_time timestamptz)
 */
export async function listRooms(): Promise<chat_preview[]> {
  const { data, error } = await supabase.rpc('list_my_rooms');
  if (error) fail(error);
  return (data ?? []).map((r: any) => ({
    room_id: r.room_id,
    match_id: r.match_id,
    partner_id: r.partner_id,
    partner_name: r.partner_name,
    partner_photo: r.partner_photo ?? null,
    partner_location: r.partner_location ?? '',
    partner_tag_code: r.partner_tag_code ?? null,
    score: r.score ?? 0,
    matched_at: r.matched_at,
    last_message: r.last_message ?? null,
    last_message_time: r.last_message_time ?? null,
  }));
}

/**
 * 單一聊天室（聊天室頁上方的對方資料、角色、契合分數）
 * 從 list_my_rooms 取出這一間，不需要另外的資料庫函數；不是成員就回傳 null
 */
export async function getRoom(roomId: number): Promise<chat_preview | null> {
  const rooms = await listRooms();
  return rooms.find((r) => r.room_id === roomId) ?? null;
}

/**
 * 聊天室的訊息，舊到新
 * SQL：SELECT * FROM message WHERE room_id = <id> ORDER BY send_time;
 */
export async function listMessages(roomId: number): Promise<message[]> {
  const { data, error } = await supabase
    .from('message')
    .select('message_id, message_text, send_time, user_id, room_id')
    .eq('room_id', roomId)
    .order('send_time');
  if (error) fail(error);
  return (data ?? []).map(toMessage);
}

/**
 * 傳一則訊息；send_time 由資料庫的預設值 now() 填入
 * SQL：INSERT INTO message (room_id, user_id, message_text) VALUES (...) RETURNING *;
 */
export async function sendMessage(roomId: number, text: string): Promise<message> {
  const userId = await requireUserId();
  const { data, error } = await supabase
    .from('message')
    .insert({ room_id: roomId, user_id: userId, message_text: text })
    .select('message_id, message_text, send_time, user_id, room_id')
    .single();
  if (error) fail(error);
  return toMessage(data);
}

/**
 * 即時接收新訊息；回傳取消訂閱的函式
 * （需要在 Supabase 的 Database → Publications 把 message 表加入 supabase_realtime）
 */
export function subscribeMessages(roomId: number, onMessage: (m: message) => void): () => void {
  const channel = supabase
    .channel(`room-${roomId}`)
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'message', filter: `room_id=eq.${roomId}` },
      (payload) => onMessage(toMessage(payload.new)),
    )
    .subscribe();
  return () => {
    supabase.removeChannel(channel);
  };
}
