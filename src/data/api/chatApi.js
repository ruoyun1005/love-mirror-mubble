import {
  CURRENT_USER_ID,
  getMockQueryMode,
  getState,
  getUserPrimaryPersona,
  mockDelay,
  mutateState,
} from '../mock/mockBackend';

const AVATAR_BG_BY_VARIANT = {
  rose: 'bg-rose/70',
  peach: 'bg-peach/80',
  lavender: 'bg-aurora',
  mint: 'bg-mint/70',
  blue: 'bg-blue/70',
};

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

function getPartnerInfo(state, room) {
  const req = state.requests.find((r) => r.id === room.requestId);
  const partnerId = req
    ? req.senderId === CURRENT_USER_ID
      ? req.receiverId
      : req.senderId
    : '';
  const partner = state.users.find((u) => u.id === partnerId);
  const partnerPrimary = getUserPrimaryPersona(state, partnerId);
  const partnerTag = partnerPrimary.tag || state.personaTags[0];

  const myRes = state.quizResults.filter((qr) => qr.userId === CURRENT_USER_ID);
  const theirRes = state.quizResults.filter((qr) => qr.userId === partnerId);
  let score = 91;
  for (const rA of myRes) {
    const rB = theirRes.find((r) => r.quizId === rA.quizId);
    if (!rB) continue;
    const c = state.compatibility.find(
      (item) =>
        (item.tagId === rA.personaTagId && item.targetTagId === rB.personaTagId) ||
        (item.tagId === rB.personaTagId && item.targetTagId === rA.personaTagId),
    );
    if (c) {
      score = c.score;
      break;
    }
  }

  return {
    partnerId,
    name: partner?.name || '同頻好友',
    personaId: partnerTag.personaId,
    personaName: partnerTag.name,
    partnerOutfit: partnerPrimary.outfit,
    avatarBg: AVATAR_BG_BY_VARIANT[partnerTag.variant] || 'bg-aurora',
    matchScore: score,
  };
}

function findRoom(state, roomIdOrPartnerId) {
  const direct = state.rooms.find((rm) => rm.id === roomIdOrPartnerId);
  if (direct) return direct;
  return state.rooms.find((rm) => {
    const req = state.requests.find((r) => r.id === rm.requestId);
    if (!req) return false;
    return req.senderId === roomIdOrPartnerId || req.receiverId === roomIdOrPartnerId;
  });
}

/**
 * 列出所有私密聊天室（含最後一則訊息與時間）
 */
export async function listRooms() {
  // TODO: 之後改成呼叫資料庫（查詢 chatroom join matchrequest 與最新 message）
  await mockDelay(300, 500);

  if (getMockQueryMode() === 'error') {
    throw new Error('載入聊天室列表失敗，請稍後再試。');
  }
  if (getMockQueryMode() === 'empty') {
    return [];
  }

  const state = getState();
  const rooms = state.rooms
    .filter((rm) => {
      const req = state.requests.find((r) => r.id === rm.requestId);
      return (
        req &&
        req.status === 'accepted' &&
        (req.senderId === CURRENT_USER_ID || req.receiverId === CURRENT_USER_ID)
      );
    })
    .map((rm) => {
      const partner = getPartnerInfo(state, rm);
      const roomMsgs = state.messages
        .filter((m) => m.roomId === rm.id)
        .sort((a, b) => new Date(a.sendTime).getTime() - new Date(b.sendTime).getTime());
      const lastMsg = roomMsgs[roomMsgs.length - 1] || null;
      const lastTimeIso = lastMsg?.sendTime || rm.createdTime;

      return {
        id: rm.id,
        requestId: rm.requestId,
        ...partner,
        lastMessage: lastMsg?.text || '已解鎖聊天室，打聲招呼吧！',
        time: formatRoomTime(lastTimeIso),
        lastTimeIso,
        unread: lastMsg && lastMsg.userId !== CURRENT_USER_ID ? 1 : 0,
      };
    })
    .sort((a, b) => new Date(b.lastTimeIso).getTime() - new Date(a.lastTimeIso).getTime());

  return rooms;
}

/**
 * 取得單一聊天室資訊
 * @param {string} roomId
 */
export async function getRoom(roomId) {
  // TODO: 之後改成呼叫資料庫（依 roomId 查詢單一 chatroom 與對方資訊）
  await mockDelay(250, 450);

  if (getMockQueryMode() === 'error') {
    throw new Error('載入聊天室資訊失敗，請稍後再試。');
  }

  const state = getState();
  const room = findRoom(state, roomId);
  if (!room) {
    throw new Error('找不到此聊天室。');
  }

  return {
    id: room.id,
    requestId: room.requestId,
    ...getPartnerInfo(state, room),
  };
}

/**
 * 列出指定聊天室的歷史訊息
 * @param {string} roomId
 */
export async function listMessages(roomId) {
  // TODO: 之後改成呼叫資料庫（查詢 message where roomId = :roomId order by sendTime asc）
  await mockDelay(250, 450);

  if (getMockQueryMode() === 'error') {
    throw new Error('載入訊息紀錄失敗，請稍後再試。');
  }

  const state = getState();
  const room = findRoom(state, roomId);
  if (!room) {
    throw new Error('找不到此聊天室。');
  }

  return state.messages
    .filter((m) => m.roomId === room.id)
    .sort((a, b) => new Date(a.sendTime).getTime() - new Date(b.sendTime).getTime())
    .map((m) => ({
      id: m.id,
      roomId: m.roomId,
      sender: m.userId === CURRENT_USER_ID ? 'me' : 'partner',
      text: m.text,
      time: formatMsgTime(m.sendTime),
      sendTime: m.sendTime,
    }));
}

/**
 * 傳送一則文字訊息
 * @param {string} roomId
 * @param {string} text
 */
export async function sendMessage(roomId, text) {
  // TODO: 之後改成呼叫資料庫（寫入 message 表）
  await mockDelay(200, 400);

  if (getMockQueryMode() === 'error') {
    throw new Error('訊息傳送失敗，請稍後再試。');
  }

  const trimmed = (text || '').trim();
  if (!trimmed) {
    throw new Error('請輸入訊息內容。');
  }

  const state = getState();
  const room = findRoom(state, roomId);
  if (!room) {
    throw new Error('找不到此聊天室。');
  }

  const now = new Date().toISOString();
  const newMsg = {
    id: `msg-${Date.now()}`,
    roomId: room.id,
    userId: CURRENT_USER_ID,
    text: trimmed,
    sendTime: now,
  };

  mutateState((s) => ({
    ...s,
    messages: [...s.messages, newMsg],
  }));

  return {
    id: newMsg.id,
    roomId: newMsg.roomId,
    sender: 'me',
    text: newMsg.text,
    time: formatMsgTime(now),
    sendTime: now,
  };
}
