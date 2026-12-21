import * as supabaseChat from '../../api/chat';
import { requireUserId } from '../../api/helpers';
import { PERSONA_REPORTS } from '../content/personaReports';

const AVATAR_BG_BY_VARIANT = {
  rose: 'bg-rose/70',
  peach: 'bg-peach/80',
  lavender: 'bg-aurora',
  mint: 'bg-mint/70',
  blue: 'bg-blue/70',
};

function getTagMeta(tagCode) {
  const report = tagCode ? PERSONA_REPORTS[tagCode] : null;
  return {
    personaId: report?.personaId || 'cookie',
    name: report?.name || '同頻好友',
    variant: report?.avatarTone || 'lavender',
  };
}

function formatMsgTime(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

function formatRoomTime(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const diffDays = Math.floor((Date.now() - d.getTime()) / 86_400_000);
  if (diffDays <= 0) return formatMsgTime(iso);
  if (diffDays === 1) return '昨天';
  const weekdays = ['週日', '週一', '週二', '週三', '週四', '週五', '週六'];
  return weekdays[d.getDay()];
}

function toFrontendRoom(r) {
  const meta = getTagMeta(r.partner_tag_code);
  const lastTimeIso = r.last_message_time || r.matched_at || '';
  return {
    id: String(r.room_id),
    requestId: String(r.match_id),
    partnerId: r.partner_id,
    name: r.partner_name || '同頻好友',
    personaId: meta.personaId,
    personaName: meta.name,
    partnerOutfit: {},
    avatarBg: AVATAR_BG_BY_VARIANT[meta.variant] || 'bg-aurora',
    matchScore: typeof r.score === 'number' ? r.score : 0,
    lastMessage: r.last_message || '已解鎖聊天室，打聲招呼吧！',
    time: formatRoomTime(lastTimeIso),
    lastTimeIso,
    unread: 0,
  };
}

function toFrontendMessage(m, myUserId) {
  return {
    id: String(m.message_id),
    roomId: String(m.room_id),
    sender: myUserId && m.user_id === myUserId ? 'me' : 'partner',
    text: m.message_text,
    time: formatMsgTime(m.send_time),
    sendTime: m.send_time,
  };
}

/**
 * 列出所有私密聊天室（呼叫 Supabase list_my_rooms RPC）
 */
export async function listRooms() {
  const rooms = await supabaseChat.listRooms();
  return rooms.map(toFrontendRoom);
}

/**
 * 取得單一聊天室資訊（呼叫 Supabase getRoom）
 * @param {string | number} roomId
 */
export async function getRoom(roomId) {
  const numericId = Number(roomId);
  if (!roomId || Number.isNaN(numericId)) {
    throw new Error('找不到此聊天室。');
  }

  const room = await supabaseChat.getRoom(numericId);
  if (!room) {
    throw new Error('找不到此聊天室。');
  }
  return toFrontendRoom(room);
}

/**
 * 列出指定聊天室的歷史訊息（呼叫 Supabase message 表）
 * @param {string | number} roomId
 */
export async function listMessages(roomId) {
  const numericId = Number(roomId);
  if (!roomId || Number.isNaN(numericId)) {
    throw new Error('找不到此聊天室。');
  }

  const [myUserId, msgs] = await Promise.all([
    requireUserId(),
    supabaseChat.listMessages(numericId),
  ]);
  return msgs.map((m) => toFrontendMessage(m, myUserId));
}

/**
 * 傳送一則文字訊息（寫入 Supabase message 表）
 * @param {string | number} roomId
 * @param {string} text
 */
export async function sendMessage(roomId, text) {
  const numericId = Number(roomId);
  if (!roomId || Number.isNaN(numericId)) {
    throw new Error('找不到此聊天室。');
  }

  const trimmed = (text || '').trim();
  if (!trimmed) {
    throw new Error('請輸入訊息內容。');
  }

  const msg = await supabaseChat.sendMessage(numericId, trimmed);
  return {
    id: String(msg.message_id),
    roomId: String(msg.room_id),
    sender: 'me',
    text: msg.message_text,
    time: formatMsgTime(msg.send_time),
    sendTime: msg.send_time,
  };
}

/**
 * 即時訂閱聊天室新訊息（呼叫 Supabase Realtime subscribeMessages）
 * @param {string | number} roomId
 * @param {(msg: { id: string, roomId: string, sender: 'me' | 'partner', text: string, time: string, sendTime: string }) => void} onMessage
 * @returns {() => void} 取消訂閱函式
 */
export function subscribeMessages(roomId, onMessage) {
  const numericId = Number(roomId);
  if (!roomId || Number.isNaN(numericId)) {
    return () => {};
  }

  let myUserId = null;
  requireUserId()
    .then((id) => {
      myUserId = id;
    })
    .catch(() => {});

  return supabaseChat.subscribeMessages(numericId, (m) => {
    onMessage(toFrontendMessage(m, myUserId));
  });
}
