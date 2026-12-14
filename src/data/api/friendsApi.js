import {
  CURRENT_USER_ID,
  getMockQueryMode,
  getState,
  getUserPrimaryPersona,
  mockDelay,
} from '../mock/mockBackend';

/**
 * 列出所有已配對（accepted）的好友，附帶對應的 roomId
 */
export async function listFriends() {
  // TODO: 之後改成呼叫資料庫（join matchrequest(status='accepted') 與 chatroom、user）
  await mockDelay(300, 500);

  if (getMockQueryMode() === 'error') {
    throw new Error('載入好友列表失敗，請稍後再試。');
  }

  const state = getState();
  return state.requests
    .filter(
      (r) =>
        r.status === 'accepted' &&
        (r.senderId === CURRENT_USER_ID || r.receiverId === CURRENT_USER_ID),
    )
    .map((req) => {
      const partnerId = req.senderId === CURRENT_USER_ID ? req.receiverId : req.senderId;
      const partner = state.users.find((u) => u.id === partnerId);
      const partnerPrimary = getUserPrimaryPersona(state, partnerId);
      const partnerTag = partnerPrimary.tag || state.personaTags[0];
      const room = state.rooms.find((rm) => rm.requestId === req.id);

      return {
        userId: partnerId,
        name: partner?.name || '同頻好友',
        city: partner?.city || '',
        personaId: partnerTag.personaId,
        personaName: partnerTag.name,
        requestId: req.id,
        roomId: room?.id || null,
        matchedAt: req.endTime || req.requestTime,
      };
    });
}
