import {
  CURRENT_USER_ID,
  getMockQueryMode,
  getState,
  getUserPrimaryPersona,
  grantAchievementIfEligible,
  grantCoins,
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

function computeCompatibility(state, userIdA, userIdB) {
  const resultsA = state.quizResults.filter((r) => r.userId === userIdA);
  const resultsB = state.quizResults.filter((r) => r.userId === userIdB);

  const scores = [];
  for (const rA of resultsA) {
    const rB = resultsB.find((r) => r.quizId === rA.quizId);
    if (!rB) continue;
    const match = state.compatibility.find(
      (c) =>
        (c.tagId === rA.personaTagId && c.targetTagId === rB.personaTagId) ||
        (c.tagId === rB.personaTagId && c.targetTagId === rA.personaTagId),
    );
    scores.push(match ? match.score : 88);
  }
  if (scores.length === 0) return 92;
  return Math.round(scores.reduce((sum, v) => sum + v, 0) / scores.length);
}

function getPrimaryTag(state, userId) {
  const info = getUserPrimaryPersona(state, userId);
  if (info.tag) return info.tag;
  const res = state.quizResults.find((r) => r.userId === userId);
  if (!res) return state.personaTags[0];
  return state.personaTags.find((t) => t.id === res.personaTagId) || state.personaTags[0];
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
 * 送出標籤破冰邀請
 * @param {string} toUserId
 * @param {{ tagId: string, message: string }} payload
 */
export async function sendInvite(toUserId, { tagId, message }) {
  // TODO: 之後改成呼叫資料庫 RPC（寫入 matchrequest 表，不直接建立聊天室）
  await mockDelay(300, 600);

  if (getMockQueryMode() === 'error') {
    throw new Error('送出破冰邀請失敗，請稍後再試。');
  }

  const state = getState();
  const existing = state.requests.find(
    (r) =>
      r.status === 'pending' &&
      ((r.senderId === CURRENT_USER_ID && r.receiverId === toUserId) ||
        (r.senderId === toUserId && r.receiverId === CURRENT_USER_ID)),
  );
  if (existing) {
    throw new Error('你們之間已經有進行中的破冰邀請囉。');
  }

  const now = new Date().toISOString();
  const newRequest = {
    id: `req-${toUserId}-${Date.now()}`,
    senderId: CURRENT_USER_ID,
    receiverId: toUserId,
    tagId,
    message: (message || '').trim() || '很高興認識你，想從這個標籤開始聊聊！',
    status: 'pending',
    requestTime: now,
    endTime: null,
  };

  mutateState((s) => ({
    ...s,
    requests: [newRequest, ...s.requests],
  }));

  grantAchievementIfEligible('ach-first-invite');
  return newRequest;
}

/**
 * 列出收到的待審核邀請
 */
export async function listReceived() {
  // TODO: 之後改成呼叫資料庫（查詢 matchrequest where receiverId = me and status = pending）
  await mockDelay(300, 500);

  if (getMockQueryMode() === 'error') {
    throw new Error('載入收到的邀請失敗，請稍後再試。');
  }

  const state = getState();
  const myCurrentTagIds = new Set(
    state.quizResults
      .filter((r) => r.userId === CURRENT_USER_ID)
      .map((r) => r.personaTagId),
  );

  return state.requests
    .filter((r) => r.receiverId === CURRENT_USER_ID && r.status === 'pending')
    .map((req) => {
      const sender = state.users.find((u) => u.id === req.senderId);
      const primaryTag = getPrimaryTag(state, req.senderId);
      const targetTag = state.personaTags.find((t) => t.id === req.tagId);
      const matchScore = computeCompatibility(state, CURRENT_USER_ID, req.senderId);
      const isTagOutdated = Boolean(req.tagId && !myCurrentTagIds.has(req.tagId));

      return {
        id: req.id,
        senderId: req.senderId,
        name: sender?.name || '神秘泡泡',
        personaId: primaryTag.personaId,
        personaName: primaryTag.name,
        avatarBg: AVATAR_BG_BY_VARIANT[primaryTag.variant] || 'bg-aurora',
        matchScore,
        time: formatRelativeTime(req.requestTime),
        tagId: req.tagId,
        tagLabel: `關於你的「${targetTag?.name || '特質標籤'}」`,
        isTagOutdated,
        message: req.message,
        status: req.status,
      };
    });
}

/**
 * 列出我送出的邀請
 */
export async function listSent() {
  // TODO: 之後改成呼叫資料庫（查詢 matchrequest where senderId = me）
  await mockDelay(300, 500);

  if (getMockQueryMode() === 'error') {
    throw new Error('載入已送出的邀請失敗，請稍後再試。');
  }

  const state = getState();
  const statusLabelMap = {
    pending: '等待回覆',
    accepted: '已同意',
    declined: '未配對',
  };

  return state.requests
    .filter((r) => r.senderId === CURRENT_USER_ID)
    .map((req) => {
      const receiver = state.users.find((u) => u.id === req.receiverId);
      const primaryTag = getPrimaryTag(state, req.receiverId);
      const tag = state.personaTags.find((t) => t.id === req.tagId) || primaryTag;
      const room = state.rooms.find((rm) => rm.requestId === req.id);

      return {
        id: req.id,
        receiverId: req.receiverId,
        name: receiver?.name || '神秘泡泡',
        personaId: primaryTag.personaId,
        avatarBg: AVATAR_BG_BY_VARIANT[primaryTag.variant] || 'bg-aurora',
        meta: `${tag.name} · ${formatRelativeTime(req.requestTime)}`,
        status: req.status === 'declined' ? 'unmatched' : req.status,
        rawStatus: req.status,
        statusLabel: statusLabelMap[req.status] || '等待回覆',
        message: req.message,
        roomId: room?.id || null,
      };
    });
}

/**
 * 依 requestId 取得單筆配對資訊（給 MatchSuccessPage 使用）
 * @param {string} requestId
 */
export async function getRequestById(requestId) {
  // TODO: 之後改成呼叫資料庫（查詢單筆 matchrequest 與對應 chatroom）
  await mockDelay(250, 450);

  const state = getState();
  const req = requestId
    ? state.requests.find((r) => r.id === requestId)
    : state.requests.find(
        (r) =>
          r.status === 'accepted' &&
          (r.senderId === CURRENT_USER_ID || r.receiverId === CURRENT_USER_ID),
      );

  if (!req) {
    throw new Error('找不到此配對紀錄。');
  }

  const partnerId = req.senderId === CURRENT_USER_ID ? req.receiverId : req.senderId;
  const partner = state.users.find((u) => u.id === partnerId);
  const myPrimary = getUserPrimaryPersona(state, CURRENT_USER_ID);
  const partnerPrimary = getUserPrimaryPersona(state, partnerId);
  const myTag = myPrimary.tag || getPrimaryTag(state, CURRENT_USER_ID);
  const partnerTag = partnerPrimary.tag || getPrimaryTag(state, partnerId);
  const room = state.rooms.find((rm) => rm.requestId === req.id);
  const matchScore = computeCompatibility(state, CURRENT_USER_ID, partnerId);

  const lastMatchReward =
    state.lastMatchReward?.requestId === req.id ? state.lastMatchReward : null;

  return {
    requestId: req.id,
    roomId: room?.id || null,
    partnerId,
    name: partner?.name || '同頻好友',
    myPersonaId: myTag.personaId,
    myPersonaName: myTag.name,
    myOutfit: myPrimary.outfit,
    partnerPersonaId: partnerTag.personaId,
    partnerPersonaName: partnerTag.name,
    partnerOutfit: partnerPrimary.outfit,
    matchScore,
    isSenderMe: req.senderId === CURRENT_USER_ID,
    coinsEarned: lastMatchReward?.coinsEarned || [],
  };
}

/**
 * 接受收到的邀請，並自動建立聊天室
 * @param {string} requestId
 */
export async function acceptInvite(requestId) {
  // TODO: 之後改成呼叫資料庫 RPC（更新 matchrequest.status='accepted' 並建立 chatroom）
  await mockDelay(300, 600);

  if (getMockQueryMode() === 'error') {
    throw new Error('接受邀請失敗，請稍後再試。');
  }

  const state = getState();
  const req = state.requests.find((r) => r.id === requestId);
  if (!req) {
    throw new Error('找不到此邀請紀錄。');
  }

  const now = new Date().toISOString();
  let room = state.rooms.find((rm) => rm.requestId === requestId);

  mutateState((s) => {
    const nextRequests = s.requests.map((r) =>
      r.id === requestId ? { ...r, status: 'accepted', endTime: now } : r,
    );

    let nextRooms = s.rooms;
    let nextMessages = s.messages;

    if (!room) {
      room = {
        id: `room-${req.senderId}-${Date.now()}`,
        requestId,
        createdTime: now,
      };
      nextRooms = [room, ...s.rooms];
      nextMessages = [
        ...s.messages,
        {
          id: `msg-open-${Date.now()}`,
          roomId: room.id,
          userId: req.senderId,
          text: req.message,
          sendTime: now,
        },
      ];
    }

    return {
      ...s,
      requests: nextRequests,
      rooms: nextRooms,
      messages: nextMessages,
    };
  });

  const partnerId = req.senderId === CURRENT_USER_ID ? req.receiverId : req.senderId;
  const partner = getState().users.find((u) => u.id === partnerId);
  const partnerName = partner?.name || partnerId;
  const coinsEarned = [];

  const matchGrant = grantCoins(
    CURRENT_USER_ID,
    50,
    `和 ${partnerName} 配對成功`,
    `match:${partnerId}`,
  );
  if (matchGrant.granted) {
    coinsEarned.push({ amount: matchGrant.amount, reason: matchGrant.reason, type: 'match' });
  }

  const achGrant = grantAchievementIfEligible('ach-first-match');
  if (achGrant.granted) {
    coinsEarned.push({ amount: achGrant.amount, reason: achGrant.reason, type: 'achievement' });
  }

  mutateState((s) => ({
    ...s,
    lastMatchReward: {
      requestId,
      coinsEarned,
      time: now,
    },
  }));

  return { request: { ...req, status: 'accepted', endTime: now }, room, coinsEarned };
}

/**
 * 婉拒收到的邀請
 * @param {string} requestId
 */
export async function declineInvite(requestId) {
  // TODO: 之後改成呼叫資料庫（更新 matchrequest.status='declined'）
  await mockDelay(300, 500);

  if (getMockQueryMode() === 'error') {
    throw new Error('婉拒邀請失敗，請稍後再試。');
  }

  const now = new Date().toISOString();
  mutateState((s) => ({
    ...s,
    requests: s.requests.map((r) =>
      r.id === requestId ? { ...r, status: 'declined', endTime: now } : r,
    ),
  }));
}
