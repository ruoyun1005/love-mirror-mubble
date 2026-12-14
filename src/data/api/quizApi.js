import {
  CURRENT_USER_ID,
  getMockQueryMode,
  getState,
  grantAchievementIfEligible,
  grantCoins,
  mockDelay,
  mutateState,
} from '../mock/mockBackend';
import { buildCandidatesFromState, getExcludedUserIds } from './recommendationsApi';

const QUIZ_THEMES = {
  intimacy: {
    index: 1,
    code: 'QUIZ 01',
    accentColor: '#9d174d',
    cardGradient: 'linear-gradient(161deg, #fce7f3 13.4%, #f9a8d4 86.6%)',
    fadeRgb: '252, 231, 243',
  },
  equality: {
    index: 2,
    code: 'QUIZ 02',
    accentColor: '#075985',
    cardGradient: 'linear-gradient(161deg, #e0f2fe 13.4%, #7dd3fc 86.6%)',
    fadeRgb: '224, 242, 254',
  },
  finance: {
    index: 3,
    code: 'QUIZ 03',
    accentColor: '#9a3412',
    cardGradient: 'linear-gradient(161deg, #ffedd5 13.4%, #fdba74 86.6%)',
    fadeRgb: '255, 237, 213',
  },
  family: {
    index: 4,
    code: 'QUIZ 04',
    accentColor: '#166534',
    cardGradient: 'linear-gradient(161deg, #dcfce7 13.4%, #86efac 86.6%)',
    fadeRgb: '220, 252, 231',
  },
  autonomy: {
    index: 5,
    code: 'QUIZ 05',
    accentColor: '#5b21b6',
    cardGradient: 'linear-gradient(161deg, #ede9fe 13.4%, #c4b5fd 86.6%)',
    fadeRgb: '237, 233, 254',
  },
};

const AVATAR_BG_BY_VARIANT = {
  rose: 'bg-rose/70',
  peach: 'bg-peach/80',
  lavender: 'bg-aurora',
  mint: 'bg-mint/70',
  blue: 'bg-blue/70',
};

function formatEstimatedDuration(questionCount) {
  const minutes = Math.max(1, Math.ceil((questionCount * 15) / 60));
  return `約 ${minutes} 分鐘`;
}

function enrichQuiz(state, quiz, idx) {
  const theme = QUIZ_THEMES[quiz.id] || {
    index: idx + 1,
    code: `QUIZ 0${idx + 1}`,
    accentColor: '#4f46e5',
    cardGradient: 'linear-gradient(161deg, #eef2ff 13.4%, #c7d2fe 86.6%)',
    fadeRgb: '238, 242, 255',
  };
  const tags = state.personaTags.filter((t) => t.quizId === quiz.id);
  const myResult = state.quizResults.find(
    (r) => r.userId === CURRENT_USER_ID && r.quizId === quiz.id,
  );
  const resultTag = myResult
    ? state.personaTags.find((t) => t.id === myResult.personaTagId)
    : null;

  const questionCount = state.questions.filter((q) => q.quizId === quiz.id).length;

  return {
    id: quiz.id,
    index: theme.index,
    code: theme.code,
    title: quiz.name,
    shortTitle: quiz.shortName || quiz.name,
    category: quiz.category,
    subtitle: quiz.description,
    questionsCount: questionCount,
    duration: formatEstimatedDuration(questionCount),
    personaId: tags[0]?.personaId || 'cookie',
    fourPersonas: tags.map((t) => t.personaId),
    accentColor: theme.accentColor,
    cardGradient: theme.cardGradient,
    fadeRgb: theme.fadeRgb,
    completed: Boolean(myResult),
    resultPersonaTagId: resultTag?.id || null,
    resultPersonaId: resultTag?.personaId || null,
    resultPersonaName: resultTag?.name || null,
    completedAt: myResult?.time || null,
  };
}

/**
 * 列出所有價值觀測驗，附上目前使用者的完成狀態與結果
 */
export async function listQuizzes() {
  // TODO: 之後改成呼叫資料庫（查詢 quiz left join gets where userId = me）
  await mockDelay(300, 500);

  if (getMockQueryMode() === 'error') {
    throw new Error('載入測驗清單失敗，請稍後再試。');
  }

  const state = getState();
  return state.quizzes.map((q, idx) => enrichQuiz(state, q, idx));
}

/**
 * 取得單份測驗的詳細資料（含題目與選項）
 * @param {string} quizId
 */
export async function getQuiz(quizId) {
  // TODO: 之後改成呼叫資料庫（查詢 quiz、question、option）
  await mockDelay(250, 450);

  if (getMockQueryMode() === 'error') {
    throw new Error('載入測驗題目失敗，請稍後再試。');
  }

  const state = getState();
  const idx = state.quizzes.findIndex((q) => q.id === quizId);
  const quiz = idx >= 0 ? state.quizzes[idx] : state.quizzes[0];
  if (!quiz) {
    throw new Error('找不到此份測驗。');
  }

  const questions = state.questions
    .filter((q) => q.quizId === quiz.id)
    .sort((a, b) => a.order - b.order)
    .map((q) => {
      const opts = state.options.filter((o) => o.questionId === q.id);
      const keys = ['A', 'B', 'C', 'D'];
      return {
        id: q.id,
        order: q.order,
        prompt: q.text,
        options: opts.map((opt, i) => ({
          id: opt.id,
          key: keys[i] || String(i + 1),
          label: opt.text,
          personaTagId: opt.personaTagId,
        })),
      };
    });

  return {
    ...enrichQuiz(state, quiz, idx >= 0 ? idx : 0),
    questions,
  };
}

/**
 * 提交測驗答案：依選項計分得出 personaTag，寫入 quizResults（重做覆蓋）並觸發首測成就
 * @param {string} quizId
 * @param {Record<string, string>} answers - { [questionId]: optionId }
 */
export async function submitQuiz(quizId, answers) {
  // TODO: 之後改成呼叫資料庫 RPC（計分並 upsert gets 表，同時檢查首測成就）
  await mockDelay(350, 600);

  if (getMockQueryMode() === 'error') {
    throw new Error('提交測驗失敗，請稍後再試。');
  }

  const state = getState();
  const quiz = state.quizzes.find((q) => q.id === quizId) || state.quizzes[0];
  if (!quiz) {
    throw new Error('找不到此份測驗。');
  }

  // 統計選項對應的 personaTagId 票數
  const counts = new Map();
  const answerOptionIds = Object.values(answers || {});
  for (const optionId of answerOptionIds) {
    const opt = state.options.find((o) => o.id === optionId);
    if (opt?.personaTagId) {
      counts.set(opt.personaTagId, (counts.get(opt.personaTagId) || 0) + 1);
    }
  }

  let winnerTagId = null;
  let maxCount = -1;
  for (const [tagId, count] of counts.entries()) {
    if (count > maxCount) {
      maxCount = count;
      winnerTagId = tagId;
    }
  }

  if (!winnerTagId) {
    const fallbackTag = state.personaTags.find((t) => t.quizId === quiz.id);
    winnerTagId = fallbackTag?.id || state.personaTags[0].id;
  }

  const now = new Date().toISOString();
  mutateState((s) => {
    const prevResult = s.quizResults.find(
      (r) => r.userId === CURRENT_USER_ID && r.quizId === quiz.id,
    );
    const filtered = s.quizResults.filter(
      (r) => !(r.userId === CURRENT_USER_ID && r.quizId === quiz.id),
    );
    const nextResults = [
      ...filtered,
      {
        userId: CURRENT_USER_ID,
        quizId: quiz.id,
        personaTagId: winnerTagId,
        time: now,
      },
    ];

    const me = s.users.find((u) => u.id === CURRENT_USER_ID);
    const currentPrimary = me?.primaryPersonaTagId || null;
    const stillUnlocked =
      currentPrimary &&
      nextResults.some(
        (r) => r.userId === CURRENT_USER_ID && r.personaTagId === currentPrimary,
      );

    // 規則：
    // 1. 原本沒有代表角色（第一份測驗）→ 自動設為這次的新人格
    // 2. 重做測驗導致原本的代表角色不再解鎖 → 自動換成同一份測驗的新人格
    // 3. 已有其他已解鎖的代表角色 → 維持原本的代表角色不自動覆蓋
    let nextPrimary = currentPrimary;
    if (!currentPrimary || (!stillUnlocked && prevResult?.personaTagId === currentPrimary)) {
      nextPrimary = winnerTagId;
    }

    return {
      ...s,
      users: s.users.map((u) =>
        u.id === CURRENT_USER_ID ? { ...u, primaryPersonaTagId: nextPrimary } : u,
      ),
      quizResults: nextResults,
    };
  });

  const quizTitle = quiz.shortName || quiz.name;
  const coinsEarned = [];

  const quizGrant = grantCoins(
    CURRENT_USER_ID,
    80,
    `完成「${quizTitle}」測驗`,
    `quiz:${quiz.id}`,
  );
  if (quizGrant.granted) {
    coinsEarned.push({ amount: quizGrant.amount, reason: quizGrant.reason, type: 'quiz' });
  }

  const achGrant = grantAchievementIfEligible('ach-first-quiz');
  if (achGrant.granted) {
    coinsEarned.push({ amount: achGrant.amount, reason: achGrant.reason, type: 'achievement' });
  }

  mutateState((s) => ({
    ...s,
    lastQuizReward: {
      quizId: quiz.id,
      coinsEarned,
      alreadyClaimed: !quizGrant.granted,
      time: now,
    },
  }));

  const tag = getState().personaTags.find((t) => t.id === winnerTagId);
  return {
    quizId: quiz.id,
    personaTag: tag,
    completedAt: now,
    coinsEarned,
    rewardAlreadyClaimed: !quizGrant.granted,
  };
}

/**
 * 取得某份測驗的結果人格與最合拍推薦對象（動態計算，不寫死）
 * @param {string} quizId
 */
export async function getResult(quizId) {
  // TODO: 之後改成呼叫資料庫（查詢 gets 結果與 calculate 契合度前 3 名）
  await mockDelay(300, 500);

  if (getMockQueryMode() === 'error') {
    throw new Error('載入測驗結果失敗，請稍後再試。');
  }

  const state = getState();
  const idx = state.quizzes.findIndex((q) => q.id === quizId);
  const quiz = idx >= 0 ? state.quizzes[idx] : state.quizzes[0];
  if (!quiz) {
    throw new Error('找不到此份測驗。');
  }

  const myResult = state.quizResults.find(
    (r) => r.userId === CURRENT_USER_ID && r.quizId === quiz.id,
  );
  if (!myResult) {
    return {
      quiz: enrichQuiz(state, quiz, idx >= 0 ? idx : 0),
      completed: false,
      personaTag: null,
      topMatches: [],
    };
  }

  const personaTag = state.personaTags.find((t) => t.id === myResult.personaTagId);
  const excludeUserIds = getExcludedUserIds(state);
  const { candidates } = buildCandidatesFromState(state, {
    excludeUserIds,
    filterQuizId: quiz.id,
  });
  const fallbackAll =
    candidates.length > 0
      ? candidates
      : buildCandidatesFromState(state, { excludeUserIds }).candidates;

  const topMatches = fallbackAll.slice(0, 3).map((c) => {
    const primaryVariant = c.tags?.[0]?.variant || 'lavender';
    return {
      id: c.id,
      name: c.name,
      personaId: c.personaId,
      avatarBg: AVATAR_BG_BY_VARIANT[primaryVariant] || 'bg-aurora',
      score: c.matchScore,
    };
  });

  const completedDate = myResult.time
    ? myResult.time.slice(0, 10).replaceAll('-', '.')
    : '2026.12.02';

  const lastReward =
    state.lastQuizReward?.quizId === quiz.id ? state.lastQuizReward : null;

  return {
    quiz: enrichQuiz(state, quiz, idx >= 0 ? idx : 0),
    completed: true,
    completedDate,
    personaTag,
    topMatches,
    coinsEarned: lastReward?.coinsEarned || [],
    rewardAlreadyClaimed: Boolean(lastReward?.alreadyClaimed),
  };
}

/**
 * 列出目前使用者已解鎖的所有人格（由 quizResults 推出）
 */
export async function listUnlockedPersonas() {
  // TODO: 之後改成呼叫資料庫（查詢 gets join per_tag where userId = me）
  await mockDelay(250, 450);

  if (getMockQueryMode() === 'error') {
    throw new Error('載入已解鎖人格失敗，請稍後再試。');
  }

  const state = getState();
  const myResults = state.quizResults
    .filter((r) => r.userId === CURRENT_USER_ID)
    .sort((a, b) => new Date(b.time || 0).getTime() - new Date(a.time || 0).getTime());
  const unlockedTags = myResults
    .map((r) => {
      const tag = state.personaTags.find((t) => t.id === r.personaTagId);
      if (!tag) return null;
      const outfit = {};
      for (const eq of state.equipped) {
        if (eq.userId === CURRENT_USER_ID && eq.personaTagId === tag.id) {
          outfit[eq.slot] = eq.itemId;
        }
      }
      return { ...tag, outfit };
    })
    .filter(Boolean);

  return {
    unlockedPersonaIds: [...new Set(unlockedTags.map((t) => t.personaId))],
    unlockedTagIds: [...new Set(unlockedTags.map((t) => t.id))],
    unlockedTags,
  };
}
