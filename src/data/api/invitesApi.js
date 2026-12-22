import * as supabaseMatch from '../../api/match';
import * as supabaseQuiz from '../../api/quiz';
import { PERSONA_REPORTS } from '../content/personaReports';
import { getPartnerOutfits } from './partnerOutfitApi';
import { getOutfit } from './wardrobeApi';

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
    name: report?.name || '特質標籤',
    variant: report?.avatarTone || 'lavender',
  };
}

function formatRelativeTime(iso) {
  if (!iso) return '剛剛';
  const diffMs = Date.now() - new Date(iso).getTime();
  if (Number.isNaN(diffMs) || diffMs < 60_000) return '剛剛';
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 60) return `${mins} 分鐘前`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} 小時前`;
  const d = new Date(iso);
  return `${d.getMonth() + 1} 月 ${d.getDate()} 日`;
}

/**
 * 送出標籤破冰邀請（呼叫 Supabase send_match_request RPC）
 * @param {string} toUserId
 * @param {{ tagId?: string, message?: string }} payload
 */
export async function sendInvite(toUserId, { tagId, message } = {}) {
  const cleanMessage = (message || '').trim() || '很高興認識你，想從這個標籤開始聊聊！';
  const matchId = await supabaseMatch.sendMatchRequest(
    toUserId,
    tagId || null,
    cleanMessage,
  );
  return {
    id: String(matchId),
    receiverId: toUserId,
    tagId: tagId || null,
    message: cleanMessage,
    status: 'pending',
    requestTime: new Date().toISOString(),
    endTime: null,
  };
}

/**
 * 列出收到的待審核邀請（呼叫 Supabase list_my_invites('received') RPC）
 */
export async function listReceived() {
  const [invites, unlocked] = await Promise.all([
    supabaseMatch.listInvites('received'),
    supabaseQuiz.listUnlockedPersonas(),
  ]);
  const myTagCodes = new Set(unlocked.map((t) => t.code));

  const pending = invites.filter((inv) => inv.status === 'pending');
  const outfitMap = await getPartnerOutfits(
    pending.map((inv) => ({
      userId: inv.partner_id,
      tagCode: inv.partner_tag_code,
    })),
  );

  return pending.map((inv) => {
    const partnerMeta = getTagMeta(inv.partner_tag_code);
    const inviteTagMeta = inv.invite_tag_code ? getTagMeta(inv.invite_tag_code) : null;
    const isTagOutdated = Boolean(inv.invite_tag_code && !myTagCodes.has(inv.invite_tag_code));

    return {
      id: String(inv.match_id),
      senderId: inv.partner_id,
      name: inv.partner_name || '神秘泡泡',
      personaId: partnerMeta.personaId,
      personaName: partnerMeta.name,
      partnerOutfit: outfitMap.get(inv.partner_id) || {},
      avatarBg: AVATAR_BG_BY_VARIANT[partnerMeta.variant] || 'bg-aurora',
      matchScore: typeof inv.score === 'number' ? inv.score : 0,
      time: formatRelativeTime(inv.request_time),
      tagId: inv.invite_tag_code,
      tagLabel: `關於你的「${inviteTagMeta?.name || '特質標籤'}」`,
      isTagOutdated,
      message: inv.icebreaker_message || '',
      status: inv.status,
    };
  });
}

/**
 * 列出我送出的邀請（呼叫 Supabase list_my_invites('sent') RPC）
 */
export async function listSent() {
  const invites = await supabaseMatch.listInvites('sent');
  const statusLabelMap = {
    pending: '等待回覆',
    accepted: '已同意',
    declined: '未配對',
  };

  const outfitMap = await getPartnerOutfits(
    invites.map((inv) => ({
      userId: inv.partner_id,
      tagCode: inv.partner_tag_code,
    })),
  );

  return invites.map((inv) => {
    const partnerMeta = getTagMeta(inv.partner_tag_code);
    const tagMeta = inv.invite_tag_code ? getTagMeta(inv.invite_tag_code) : partnerMeta;

    return {
      id: String(inv.match_id),
      receiverId: inv.partner_id,
      name: inv.partner_name || '神秘泡泡',
      personaId: partnerMeta.personaId,
      partnerOutfit: outfitMap.get(inv.partner_id) || {},
      avatarBg: AVATAR_BG_BY_VARIANT[partnerMeta.variant] || 'bg-aurora',
      meta: `${tagMeta.name} · ${formatRelativeTime(inv.request_time)}`,
      status: inv.status === 'declined' ? 'unmatched' : inv.status,
      rawStatus: inv.status,
      statusLabel: statusLabelMap[inv.status] || '等待回覆',
      message: inv.icebreaker_message || '',
      roomId: inv.room_id != null ? String(inv.room_id) : null,
    };
  });
}

/**
 * 依 requestId 取得單筆配對資訊（呼叫 Supabase get_match_detail RPC）
 * @param {string | number} requestId
 */
export async function getRequestById(requestId) {
  const numericId = Number(requestId);
  if (!requestId || Number.isNaN(numericId)) {
    throw new Error('找不到此配對紀錄。');
  }

  const detail = await supabaseMatch.getMatchDetail(numericId);
  if (!detail) {
    throw new Error('找不到此配對紀錄。');
  }

  const myMeta = getTagMeta(detail.my_tag_code);
  const partnerMeta = getTagMeta(detail.partner_tag_code);
  const [myOutfit, partnerOutfitMap] = await Promise.all([
    detail.my_tag_code ? getOutfit(detail.my_tag_code).catch(() => ({})) : Promise.resolve({}),
    getPartnerOutfits([{ userId: detail.partner_id, tagCode: detail.partner_tag_code }]),
  ]);

  return {
    requestId: String(detail.match_id),
    roomId: detail.room_id != null ? String(detail.room_id) : null,
    partnerId: detail.partner_id,
    name: detail.partner_name || '同頻好友',
    myPersonaId: myMeta.personaId,
    myPersonaName: myMeta.name,
    myOutfit,
    partnerPersonaId: partnerMeta.personaId,
    partnerPersonaName: partnerMeta.name,
    partnerOutfit: partnerOutfitMap.get(detail.partner_id) || {},
    matchScore: typeof detail.score === 'number' ? detail.score : 0,
    isSenderMe: Boolean(detail.is_sender_me),
    coinsEarned: detail.coins_earned || [],
  };
}

/**
 * 接受收到的邀請（呼叫 Supabase respond_match_request(p_match_id, true)）
 * @param {string | number} requestId
 */
export async function acceptInvite(requestId) {
  const numericId = Number(requestId);
  if (!requestId || Number.isNaN(numericId)) {
    throw new Error('無效的邀請編號。');
  }

  const res = await supabaseMatch.respondMatchRequest(numericId, true);
  return {
    request: { id: String(numericId), status: 'accepted' },
    room: res.room_id != null ? { id: String(res.room_id) } : null,
    coinsEarned: res.coins_earned || [],
  };
}

/**
 * 婉拒收到的邀請（呼叫 Supabase respond_match_request(p_match_id, false)）
 * @param {string | number} requestId
 */
export async function declineInvite(requestId) {
  const numericId = Number(requestId);
  if (!requestId || Number.isNaN(numericId)) {
    throw new Error('無效的邀請編號。');
  }

  await supabaseMatch.respondMatchRequest(numericId, false);
}
