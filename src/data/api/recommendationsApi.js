/**
 * @typedef {object} CandidateTag
 * @property {string} id
 * @property {string} label
 * @property {string} variant
 * @property {string} [opener]
 *
 * @typedef {object} Candidate
 * @property {string} id
 * @property {string} name
 * @property {number | null} age
 * @property {string} city
 * @property {string} bio
 * @property {string} personaId
 * @property {Array<{ slot: string, itemId: string }>} outfit
 * @property {number} matchScore
 * @property {string} categoryLabel
 * @property {string} stageTone
 * @property {string[]} categories
 * @property {CandidateTag[]} tags
 */

import {
  CURRENT_USER_ID,
  getMockQueryMode,
  getState,
  getUserPrimaryPersona,
  mockDelay,
  mutateState,
} from '../mock/mockBackend';
import { sendInvite as sendInviteFromInvites } from './invitesApi';

const STAGE_TONE_BY_VARIANT = {
  rose: 'rose-pink',
  mint: 'mint',
  blue: 'blue',
  peach: 'peach',
  lavender: 'lavender-rose',
};

function computeAge(birthDate) {
  if (!birthDate) return null;
  const birth = new Date(birthDate);
  if (Number.isNaN(birth.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
    age -= 1;
  }
  return age;
}

/**
 * 依 mockBackend 計算某位目標使用者的推薦卡片資料（供探索頁與測驗結果頁共用）
 */
export function buildCandidatesFromState(state, { excludeUserIds = new Set(), filterQuizId = null } = {}) {
  const myResults = state.quizResults.filter((r) => r.userId === CURRENT_USER_ID);
  if (myResults.length === 0) {
    return { noQuiz: true, candidates: [] };
  }

  const candidates = [];

  for (const user of state.users) {
    if (user.id === CURRENT_USER_ID) continue;
    if (excludeUserIds.has(user.id)) continue;

    const theirResults = state.quizResults.filter((r) => r.userId === user.id);
    if (theirResults.length === 0) continue;

    // 找出共同測驗並計算 compatibility 平均分
    const sharedScores = [];
    let primarySharedQuizId = null;

    for (const myRes of myResults) {
      if (filterQuizId && myRes.quizId !== filterQuizId) continue;
      const theirRes = theirResults.find((r) => r.quizId === myRes.quizId);
      if (!theirRes) continue;
      if (!primarySharedQuizId) primarySharedQuizId = myRes.quizId;

      const comp = state.compatibility.find(
        (c) =>
          (c.tagId === myRes.personaTagId && c.targetTagId === theirRes.personaTagId) ||
          (c.tagId === theirRes.personaTagId && c.targetTagId === myRes.personaTagId),
      );
      sharedScores.push(comp ? comp.score : 85);
    }

    if (sharedScores.length === 0) continue;

    const matchScore = Math.round(
      sharedScores.reduce((sum, v) => sum + v, 0) / sharedScores.length,
    );

    const primaryInfo = getUserPrimaryPersona(state, user.id);
    const primaryRes =
      theirResults.find((r) => r.personaTagId === primaryInfo.personaTagId) ||
      theirResults.find((r) => r.quizId === primarySharedQuizId) ||
      theirResults[0];
    const primaryTag =
      primaryInfo.tag ||
      state.personaTags.find((t) => t.id === primaryRes.personaTagId) ||
      state.personaTags[0];
    const primaryQuiz = state.quizzes.find((q) => q.id === primaryRes.quizId);

    const tags = theirResults.slice(0, 3).map((r) => {
      const t = state.personaTags.find((tag) => tag.id === r.personaTagId);
      return {
        id: t?.id || r.personaTagId,
        label: t?.name || '特質標籤',
        variant: t?.variant || 'lavender',
        opener: t?.opener,
      };
    });

    const outfit = state.equipped
      .filter((eq) => eq.userId === user.id && eq.personaTagId === primaryTag.id)
      .map((eq) => ({ slot: eq.slot, itemId: eq.itemId }));

    const categories = [];
    if (matchScore >= 90) categories.push('high-match');
    if (theirResults.some((r) => r.quizId === 'intimacy')) categories.push('intimacy');

    const stageTone =
      user.id === 'ayang'
        ? 'rose-pink'
        : STAGE_TONE_BY_VARIANT[primaryTag.variant] || 'lavender-rose';

    candidates.push({
      id: user.id,
      name: user.name,
      age: computeAge(user.birthDate),
      city: user.city,
      bio: user.bio,
      personaId: primaryTag.personaId,
      outfit,
      matchScore,
      categoryLabel: primaryQuiz?.shortName || '親密關係與承諾',
      stageTone,
      categories,
      tags,
    });
  }

  candidates.sort((a, b) => b.matchScore - a.matchScore);
  return { noQuiz: false, candidates };
}

/**
 * 取得探索頁與測驗結果頁共用的排除名單（已略過、已有邀請往來）
 */
export function getExcludedUserIds(state) {
  const excluded = new Set();
  for (const sk of state.skips) {
    if (sk.userId === CURRENT_USER_ID) excluded.add(sk.targetUserId);
  }
  for (const req of state.requests) {
    if (req.senderId === CURRENT_USER_ID) excluded.add(req.receiverId);
    if (req.receiverId === CURRENT_USER_ID) excluded.add(req.senderId);
  }
  return excluded;
}

/**
 * 取得探索頁推薦名單
 * @param {{ limit?: number }} [options]
 */
export async function fetchRecommendations({ limit } = {}) {
  // TODO: 之後改成呼叫資料庫（依共同測驗計算 compatibility 平均並排除已略過與已有邀請者）
  await mockDelay(300, 600);

  const mode = getMockQueryMode();
  if (mode === 'error') {
    throw new Error('暫時無法載入推薦名單，請稍後再試。');
  }
  if (mode === 'noQuiz') {
    return { noQuiz: true, candidates: [] };
  }
  if (mode === 'empty') {
    return { noQuiz: false, candidates: [] };
  }

  const state = getState();
  const excluded = getExcludedUserIds(state);

  const { noQuiz, candidates } = buildCandidatesFromState(state, { excludeUserIds: excluded });
  if (noQuiz) return { noQuiz: true, candidates: [] };

  return {
    noQuiz: false,
    candidates: typeof limit === 'number' ? candidates.slice(0, limit) : candidates,
  };
}

/**
 * 略過一位推薦人選
 * @param {string} userId
 */
export async function skipCandidate(userId) {
  // TODO: 之後改成呼叫資料庫（寫入 skips 表）
  await mockDelay(250, 450);

  if (getMockQueryMode() === 'error') {
    throw new Error('略過失敗，請稍後再試。');
  }

  mutateState((s) => {
    const exists = s.skips.some(
      (sk) => sk.userId === CURRENT_USER_ID && sk.targetUserId === userId,
    );
    if (exists) return s;
    return {
      ...s,
      skips: [...s.skips, { userId: CURRENT_USER_ID, targetUserId: userId }],
    };
  });
}

/**
 * 送出破冰邀請（委派至 invitesApi，確保與信箱連動）
 */
export async function sendInvite(candidateId, payload) {
  return sendInviteFromInvites(candidateId, payload);
}

/**
 * 清除目前使用者的略過紀錄（讓使用者在看完推薦時可重設略過）
 */
export function clearMySkips() {
  mutateState((s) => ({
    ...s,
    skips: s.skips.filter((sk) => sk.userId !== CURRENT_USER_ID),
  }));
}
