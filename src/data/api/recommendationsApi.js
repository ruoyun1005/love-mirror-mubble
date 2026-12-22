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

import * as supabaseMatch from '../../api/match';
import * as supabaseQuiz from '../../api/quiz';
import { requireUserId } from '../../api/helpers';
import { PERSONA_REPORTS } from '../content/personaReports';
import { getState } from '../mock/mockBackend';
import { sendInvite as sendInviteFromInvites } from './invitesApi';
import { getPartnerOutfits } from './partnerOutfitApi';

const SKIP_STORAGE_PREFIX = 'mmbubble-skips:';

const STAGE_TONE_BY_TONE = {
  rose: 'rose-pink',
  mint: 'mint',
  blue: 'blue',
  peach: 'peach',
  lavender: 'lavender-rose',
};

const QUIZ_SHORT_LABEL = {
  intimacy: '親密關係與承諾',
  equality: '平等與性別角色',
  finance: '金錢與經濟',
  family: '家庭與未來生涯',
  autonomy: '自主與成長',
};

function readSkippedIds(myUserId) {
  if (!myUserId) return new Set();
  try {
    const raw = localStorage.getItem(`${SKIP_STORAGE_PREFIX}${myUserId}`);
    if (!raw) return new Set();
    const arr = JSON.parse(raw);
    return new Set(Array.isArray(arr) ? arr : []);
  } catch {
    return new Set();
  }
}

function writeSkippedIds(myUserId, idSet) {
  if (!myUserId) return;
  try {
    localStorage.setItem(`${SKIP_STORAGE_PREFIX}${myUserId}`, JSON.stringify([...idSet]));
  } catch {
    // 忽略 storage 空間不足等非致命錯誤
  }
}

function getTagMeta(tagCode) {
  const report = tagCode ? PERSONA_REPORTS[tagCode] : null;
  const mockTag = tagCode
    ? getState().personaTags.find((t) => t.id === tagCode)
    : null;
  return {
    personaId: report?.personaId || mockTag?.personaId || 'cookie',
    name: report?.name || mockTag?.name || '特質標籤',
    variant: report?.avatarTone || mockTag?.variant || 'lavender',
    opener:
      mockTag?.opener ||
      (report?.name ? `我也對「${report.name}」很有共鳴，想認識你聊聊！` : undefined),
  };
}

function toFrontendCandidate(rec, outfitObj = {}, myQuizCodes = new Set()) {
  const recTags = Array.isArray(rec.tags) ? rec.tags : [];
  const primaryCode = rec.primary_tag_code || recTags[0]?.code || 'tag-commitment';
  const primaryMeta = getTagMeta(primaryCode);

  const tags = recTags.slice(0, 3).map((t) => {
    const meta = getTagMeta(t.code);
    return {
      id: t.code,
      label: t.per_tagname || meta.name,
      variant: meta.variant,
      opener: meta.opener,
    };
  });

  // 若對方沒有回傳 tags 陣列，至少補上代表角色標籤供破冰邀請選用
  if (tags.length === 0 && primaryCode) {
    tags.push({
      id: primaryCode,
      label: primaryMeta.name,
      variant: primaryMeta.variant,
      opener: primaryMeta.opener,
    });
  }

  const primaryQuizCode = recTags[0]?.quiz_code || 'intimacy';
  const categories = [];
  if (rec.score >= 80) categories.push('high-match');
  // 兩人都做過的測驗，才列入該測驗的篩選
  for (const t of recTags) {
    if (myQuizCodes.has(t.quiz_code)) categories.push(t.quiz_code);
  }

  const outfit = Object.entries(outfitObj || {}).map(([slot, itemId]) => ({
    slot,
    itemId,
  }));

  return {
    id: rec.user_id,
    name: rec.user_name || '神秘泡泡',
    age: rec.age ?? null,
    city: rec.location || '',
    bio: rec.bio || '',
    personaId: primaryMeta.personaId,
    outfit,
    matchScore: typeof rec.score === 'number' ? rec.score : 0,
    categoryLabel: QUIZ_SHORT_LABEL[primaryQuizCode] || '親密關係與承諾',
    stageTone: STAGE_TONE_BY_TONE[primaryMeta.variant] || 'lavender-rose',
    categories,
    tags,
  };
}

/**
 * 取得探索頁推薦名單（呼叫 Supabase get_recommendations RPC）
 * @param {{ limit?: number }} [options]
 */
export async function fetchRecommendations({ limit = 20 } = {}) {
  const [myUserId, quizzes] = await Promise.all([
    requireUserId(),
    supabaseQuiz.listQuizzes(),
  ]);

  const myQuizCodes = new Set(quizzes.filter((q) => q.is_completed).map((q) => q.code));
  if (myQuizCodes.size === 0) {
    return { noQuiz: true, candidates: [] };
  }

  const [best, interested] = await Promise.all([
    supabaseMatch.getRecommendations('best', limit),
    supabaseMatch.getRecommendations('interested', limit),
  ]);

  const skipped = readSkippedIds(myUserId);
  const byUserId = new Map();
  for (const rec of [...best, ...interested]) {
    if (!rec?.user_id || rec.user_id === myUserId) continue;
    if (skipped.has(rec.user_id)) continue;
    if (!byUserId.has(rec.user_id)) {
      byUserId.set(rec.user_id, rec);
    }
  }

  const uniqueRecs = [...byUserId.values()];
  const outfitMap = await getPartnerOutfits(
    uniqueRecs.map((rec) => ({
      userId: rec.user_id,
      tagCode: rec.primary_tag_code || rec.tags?.[0]?.code || null,
    })),
  );

  const candidates = uniqueRecs
    .map((rec) => toFrontendCandidate(rec, outfitMap.get(rec.user_id) || {}, myQuizCodes))
    .sort((a, b) => b.matchScore - a.matchScore);

  return {
    noQuiz: false,
    candidates: typeof limit === 'number' ? candidates.slice(0, limit) : candidates,
  };
}

/**
 * 略過一位推薦人選
 * TODO: 雲端資料庫目前尚未建立 skips 表，略過暫存於前端 localStorage，待後端補上 skips 表後改寫入資料庫
 * @param {string} userId
 */
export async function skipCandidate(userId) {
  const myUserId = await requireUserId();
  const skipped = readSkippedIds(myUserId);
  skipped.add(userId);
  writeSkippedIds(myUserId, skipped);
}

/**
 * 送出破冰邀請（委派至 invitesApi）
 */
export async function sendInvite(candidateId, payload) {
  return sendInviteFromInvites(candidateId, payload);
}

/**
 * 清除目前使用者的略過紀錄（讓使用者在看完推薦時可重設略過）
 */
export async function clearMySkips() {
  const myUserId = await requireUserId();
  writeSkippedIds(myUserId, new Set());
}
