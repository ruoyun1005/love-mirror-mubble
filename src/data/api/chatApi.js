import * as supabaseChat from '../../api/chat';
import * as supabaseMatch from '../../api/match';
import { requireUserId } from '../../api/helpers';
import { PERSONA_REPORTS } from '../content/personaReports';
import { getPartnerOutfits } from './partnerOutfitApi';

const AVATAR_BG_BY_VARIANT = {
  rose: 'bg-rose/70',
  peach: 'bg-peach/80',
  lavender: 'bg-aurora',
  mint: 'bg-mint/70',
  blue: 'bg-blue/70',
};

const HAS_TIMEZONE_REGEX = /([zZ]|[+-]\d{2}(?::?\d{2})?)$/;

/**
 * 將沒有時區後綴的 UTC 時間字串（例如 PostgreSQL timestamp without time zone）補上 Z，
 * 避免被 new Date() 誤判為本地時間而少 8 小時；若已帶有時區（Z 或 +00:00 等）則不重複補。
 * @param {string | null | undefined} iso
 * @returns {string}
 */
export function normalizeUtcTimestamp(iso) {
  if (!iso) return '';
  const trimmed = String(iso).trim();
  if (!trimmed) return '';
  const normalizedSep = trimmed.includes(' ') && !trimmed.includes('T')
    ? trimmed.replace(' ', 'T')
    : trimmed;
  if (HAS_TIMEZONE_REGEX.test(normalizedSep)) {
    return normalizedSep;
  }
  return `${normalizedSep}Z`;
}

function getTagMeta(tagCode) {
  const report = tagCode ? PERSONA_REPORTS[tagCode] : null;
  return {
    personaId: report?.personaId || 'cookie',
    name: report?.name || '同頻好友',
    variant: report?.avatarTone || 'lavender',
  };
}

function formatMsgTime(iso) {
  const normalized = normalizeUtcTimestamp(iso);
  if (!normalized) return '';
  const d = new Date(normalized);
  if (Number.isNaN(d.getTime())) return '';
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

function formatRoomTime(iso) {
  const normalized = normalizeUtcTimestamp(iso);
  if (!normalized) return '';
  const d = new Date(normalized);
  if (Number.isNaN(d.getTime())) return '';
  const diffDays = Math.floor((Date.now() - d.getTime()) / 86_400_000);
  if (diffDays <= 0) return formatMsgTime(normalized);
  if (diffDays === 1) return '昨天';
  const weekdays = ['週日', '週一', '週二', '週三', '週四', '週五', '週六'];
  return weekdays[d.getDay()];
}

function toFrontendRoom(r, partnerOutfit = {}) {
  const meta = getTagMeta(r.partner_tag_code);
  const lastTimeIso = normalizeUtcTimestamp(r.last_message_time || r.matched_at || '');
  return {
    id: String(r.room_id),
    requestId: String(r.match_id),
    partnerId: r.partner_id,
    name: r.partner_name || '同頻好友',
    personaId: meta.personaId,
    personaName: meta.name,
    hasPersona: Boolean(PERSONA_REPORTS[r.partner_tag_code]),
    partnerOutfit,
    avatarBg: AVATAR_BG_BY_VARIANT[meta.variant] || 'bg-aurora',
    matchScore: typeof r.score === 'number' ? r.score : 0,
    lastMessage: r.last_message || '已解鎖聊天室，打聲招呼吧！',
    time: formatRoomTime(lastTimeIso),
    lastTimeIso,
    unread: 0,
  };
}

function toFrontendMessage(m, myUserId) {
  const sendTime = normalizeUtcTimestamp(m.send_time);
  return {
    id: String(m.message_id),
    roomId: String(m.room_id),
    sender: myUserId && m.user_id === myUserId ? 'me' : 'partner',
    text: m.message_text,
    time: formatMsgTime(sendTime),
    sendTime,
  };
}

/**
 * 從 sent / received 邀請列表中找出與此聊天室對應的破冰邀請訊息，
 * 轉成置頂第一則訊息（僅前端呈現，不寫入資料庫）
 */
async function buildIcebreakerFirstMessage(roomId, matchId) {
  if (matchId == null) return null;
  try {
    const [sentList, receivedList] = await Promise.all([
      supabaseMatch.listInvites('sent'),
      supabaseMatch.listInvites('received'),
    ]);

    const sentMatch = sentList.find((inv) => inv.match_id === matchId);
    const receivedMatch = !sentMatch
      ? receivedList.find((inv) => inv.match_id === matchId)
      : null;

    const matched = sentMatch || receivedMatch;
    const text = (matched?.icebreaker_message || '').trim();
    if (!matched || !text) return null;

    const sendTime = normalizeUtcTimestamp(matched.request_time);
    return {
      id: `icebreaker-${matched.match_id}`,
      roomId: String(roomId),
      sender: sentMatch ? 'me' : 'partner',
      text,
      time: formatMsgTime(sendTime),
      sendTime,
      isIcebreaker: true,
    };
  } catch {
    return null;
  }
}

/**
 * 列出所有私密聊天室（呼叫 Supabase list_my_rooms RPC）
 */
export async function listRooms() {
  const rooms = await supabaseChat.listRooms();
  const outfitMap = await getPartnerOutfits(
    rooms.map((r) => ({
      userId: r.partner_id,
      tagCode: r.partner_tag_code,
    })),
  );
  return rooms.map((r) => toFrontendRoom(r, outfitMap.get(r.partner_id) || {}));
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
  const outfitMap = await getPartnerOutfits([
    { userId: room.partner_id, tagCode: room.partner_tag_code },
  ]);
  return toFrontendRoom(room, outfitMap.get(room.partner_id) || {});
}

/**
 * 列出指定聊天室的歷史訊息（呼叫 Supabase message 表，並在最上方補上破冰邀請訊息）
 * @param {string | number} roomId
 */
export async function listMessages(roomId) {
  const numericId = Number(roomId);
  if (!roomId || Number.isNaN(numericId)) {
    throw new Error('找不到此聊天室。');
  }

  const [myUserId, msgs, room] = await Promise.all([
    requireUserId(),
    supabaseChat.listMessages(numericId),
    supabaseChat.getRoom(numericId),
  ]);

  const mapped = msgs.map((m) => toFrontendMessage(m, myUserId));
  const icebreaker = await buildIcebreakerFirstMessage(numericId, room?.match_id);
  return icebreaker ? [icebreaker, ...mapped] : mapped;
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
  const sendTime = normalizeUtcTimestamp(msg.send_time);
  return {
    id: String(msg.message_id),
    roomId: String(msg.room_id),
    sender: 'me',
    text: msg.message_text,
    time: formatMsgTime(sendTime),
    sendTime,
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
