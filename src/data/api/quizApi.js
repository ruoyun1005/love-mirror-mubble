import * as supabaseQuiz from '../../api/quiz';
import { getBestMatchUsers } from '../../api/match';
import { supabase } from '../../api/supabaseClient';
import { PERSONA_REPORTS } from '../content/personaReports';
import { emitDataChange } from './syncBus';
import { getOutfit } from './wardrobeApi';
import {
  CURRENT_USER_ID,
  getState,
  mutateState,
} from '../mock/mockBackend';

const QUIZ_TAG_CODES = {
  intimacy: ['tag-commitment', 'tag-loyalty', 'tag-rel-autonomy', 'tag-growth'],
  equality: ['tag-equality', 'tag-division', 'tag-traditional', 'tag-individual-dev'],
  finance: ['tag-security', 'tag-sharing', 'tag-fin-autonomy', 'tag-quality'],
  family: ['tag-family', 'tag-career', 'tag-ind-life', 'tag-flexible'],
  autonomy: ['tag-personal-autonomy', 'tag-companion', 'tag-privacy', 'tag-explore'],
};

const QUIZ_THEMES = {
  intimacy: {
    index: 1,
    code: 'QUIZ 01',
    shortTitle: '親密關係與承諾',
    fourPersonas: ['cookie', 'ladybug', 'star', 'green-apple'],
    accentColor: '#9d174d',
    cardGradient: 'linear-gradient(161deg, #fce7f3 13.4%, #f9a8d4 86.6%)',
    fadeRgb: '252, 231, 243',
  },
  equality: {
    index: 2,
    code: 'QUIZ 02',
    shortTitle: '平等與性別角色',
    fourPersonas: ['octopus', 'cheese-wedge', 'bear', 'arrow'],
    accentColor: '#075985',
    cardGradient: 'linear-gradient(161deg, #e0f2fe 13.4%, #7dd3fc 86.6%)',
    fadeRgb: '224, 242, 254',
  },
  finance: {
    index: 3,
    code: 'QUIZ 03',
    shortTitle: '金錢與經濟',
    fourPersonas: ['squirrel', 'peach', 'cube', 'sun'],
    accentColor: '#9a3412',
    cardGradient: 'linear-gradient(161deg, #ffedd5 13.4%, #fdba74 86.6%)',
    fadeRgb: '255, 237, 213',
  },
  family: {
    index: 4,
    code: 'QUIZ 04',
    shortTitle: '家庭與未來生涯',
    fourPersonas: ['capybara', 'rocket', 'avocado', 'crab'],
    accentColor: '#166534',
    cardGradient: 'linear-gradient(161deg, #dcfce7 13.4%, #86efac 86.6%)',
    fadeRgb: '220, 252, 231',
  },
  autonomy: {
    index: 5,
    code: 'QUIZ 05',
    shortTitle: '自主與成長',
    fourPersonas: ['bluebird', 'heart', 'crescent-moon', 'fox'],
    accentColor: '#5b21b6',
    cardGradient: 'linear-gradient(161deg, #ede9fe 13.4%, #c4b5fd 86.6%)',
    fadeRgb: '237, 233, 254',
  },
};

// 20 個人格標籤的前端視覺對照表（Design System 角色圖示、色系、標語）
const TAG_VISUAL_META = {
  'tag-commitment': {
    name: '長期承諾型',
    personaId: 'cookie',
    variant: 'rose',
    tagline: '像拱門，穩穩守護彼此的長久承諾',
  },
  'tag-loyalty': {
    name: '忠誠共識型',
    personaId: 'ladybug',
    variant: 'rose',
    tagline: '像交集圈，在交會處建立最深的信任',
  },
  'tag-rel-autonomy': {
    name: '關係自主型',
    personaId: 'star',
    variant: 'blue',
    tagline: '像雲團，輕盈自在地陪在彼此身旁',
  },
  'tag-growth': {
    name: '共同成長型',
    personaId: 'green-apple',
    variant: 'mint',
    tagline: '像疊疊石，一起往上堆疊更穩固的默契',
  },
  'tag-equality': {
    name: '平等共決型',
    personaId: 'octopus',
    variant: 'blue',
    tagline: '像方方，把公平與尊重擺在最中間',
  },
  'tag-division': {
    name: '能力分工型',
    personaId: 'cheese-wedge',
    variant: 'peach',
    tagline: '像對半圓，各展所長剛剛好拼成完整',
  },
  'tag-traditional': {
    name: '傳統角色型',
    personaId: 'bear',
    variant: 'peach',
    tagline: '像小屋，給重要的人最安穩的避風港',
  },
  'tag-individual-dev': {
    name: '個別發展型',
    personaId: 'arrow',
    variant: 'mint',
    tagline: '像長條條，彼此加油也往各自方向延伸',
  },
  'tag-security': {
    name: '安全保障型',
    personaId: 'squirrel',
    variant: 'blue',
    tagline: '像盾盾，穩穩守住未來的每一份安心',
  },
  'tag-sharing': {
    name: '共享互助型',
    personaId: 'peach',
    variant: 'peach',
    tagline: '像花瓣，把溫柔與資源大方分享給彼此',
  },
  'tag-fin-autonomy': {
    name: '財務自主型',
    personaId: 'cube',
    variant: 'lavender',
    tagline: '像三角，結構清晰又彼此尊重',
  },
  'tag-quality': {
    name: '品質體驗型',
    personaId: 'sun',
    variant: 'rose',
    tagline: '像鑽石，把每個日常過得閃閃發亮',
  },
  'tag-family': {
    name: '家庭連結型',
    personaId: 'capybara',
    variant: 'mint',
    tagline: '像串串，把溫暖的連結串在一起',
  },
  'tag-career': {
    name: '生涯發展型',
    personaId: 'rocket',
    variant: 'blue',
    tagline: '像山尖，一步步走向更高的風景',
  },
  'tag-ind-life': {
    name: '自主生活型',
    personaId: 'avocado',
    variant: 'lavender',
    tagline: '像鵝卵石，溫潤而自足地生活著',
  },
  'tag-flexible': {
    name: '彈性協調型',
    personaId: 'crab',
    variant: 'peach',
    tagline: '像扭扭，柔軟地適應每一次轉彎',
  },
  'tag-personal-autonomy': {
    name: '個人自主型',
    personaId: 'bluebird',
    variant: 'lavender',
    tagline: '像圓點，保持完整而自在的自己',
  },
  'tag-companion': {
    name: '親密陪伴型',
    personaId: 'heart',
    variant: 'rose',
    tagline: '像愛心，把溫暖的陪伴放進每個瞬間',
  },
  'tag-privacy': {
    name: '隱私界線型',
    personaId: 'crescent-moon',
    variant: 'lavender',
    tagline: '像扇貝，溫柔守護彼此的舒適界線',
  },
  'tag-explore': {
    name: '共同探索型',
    personaId: 'fox',
    variant: 'mint',
    tagline: '像四角星，一起點亮未知的新風景',
  },
};

const AVATAR_BG_BY_VARIANT = {
  rose: 'bg-rose/70',
  peach: 'bg-peach/80',
  lavender: 'bg-aurora',
  mint: 'bg-mint/70',
  blue: 'bg-blue/70',
};

// 暫存選項 → per_tag_code 對照（供 submitQuiz 計分用）與最近一次交卷的金幣獎勵（供解鎖頁顯示用）
const optionTagCache = new Map();
const lastRewardByQuiz = new Map();

function formatEstimatedDuration(questionCount) {
  const minutes = Math.max(1, Math.ceil((questionCount * 15) / 60));
  return `約 ${minutes} 分鐘`;
}

function getQuizTheme(quizCode, idx = 0) {
  return (
    QUIZ_THEMES[quizCode] || {
      index: idx + 1,
      code: `QUIZ 0${idx + 1}`,
      shortTitle: '',
      fourPersonas: ['cookie', 'ladybug', 'star', 'green-apple'],
      accentColor: '#4f46e5',
      cardGradient: 'linear-gradient(161deg, #eef2ff 13.4%, #c7d2fe 86.6%)',
      fadeRgb: '238, 242, 255',
    }
  );
}

function toFrontendQuizSummary(row, idx) {
  const theme = getQuizTheme(row.code, idx);
  const resultTagMeta = row.my_tag_code ? TAG_VISUAL_META[row.my_tag_code] : null;
  const questionCount = Number(row.question_count || 0);

  return {
    id: row.code,
    index: theme.index,
    code: theme.code,
    title: row.name,
    shortTitle: theme.shortTitle || row.name,
    category: row.category,
    subtitle: row.description,
    questionsCount: questionCount,
    duration: formatEstimatedDuration(questionCount),
    personaId: theme.fourPersonas[0] || 'cookie',
    fourPersonas: theme.fourPersonas,
    accentColor: theme.accentColor,
    cardGradient: theme.cardGradient,
    fadeRgb: theme.fadeRgb,
    completed: Boolean(row.is_completed),
    resultPersonaTagId: row.my_tag_code || null,
    resultPersonaId: resultTagMeta?.personaId || null,
    resultPersonaName: resultTagMeta?.name || null,
    completedAt: row.completed_at || null,
  };
}

function cacheOptionsFromDetail(quizCode, questions) {
  const map = new Map();
  for (const q of questions || []) {
    for (const opt of q.options || []) {
      map.set(String(opt.option_id), opt.per_tag_code);
    }
  }
  optionTagCache.set(quizCode, map);
  return map;
}

/**
 * 列出所有價值觀測驗，附上目前使用者的完成狀態與結果（Supabase）
 */
export async function listQuizzes() {
  const rows = await supabaseQuiz.listQuizzes();
  return rows.map((row, idx) => toFrontendQuizSummary(row, idx));
}

/**
 * 取得單份測驗的詳細資料（含題目與選項，Supabase）
 * @param {string} quizId - 測驗代碼（如 'intimacy'）
 */
export async function getQuiz(quizId) {
  const [detail, summaries] = await Promise.all([
    supabaseQuiz.getQuiz(quizId),
    supabaseQuiz.listQuizzes(),
  ]);

  cacheOptionsFromDetail(detail.code, detail.questions);

  const summaryIdx = summaries.findIndex((s) => s.code === detail.code);
  const summary =
    summaryIdx >= 0
      ? toFrontendQuizSummary(summaries[summaryIdx], summaryIdx)
      : toFrontendQuizSummary(
        {
          code: detail.code,
          name: detail.name,
          category: detail.code,
          description: '',
          question_count: detail.questions.length,
          is_completed: false,
          my_tag_code: null,
          completed_at: null,
        },
        0,
      );

  const keys = ['A', 'B', 'C', 'D'];
  const questions = (detail.questions || []).map((q) => ({
    id: String(q.ques_id),
    order: q.seq,
    prompt: q.text,
    options: (q.options || []).map((opt, i) => ({
      id: String(opt.option_id),
      key: keys[i] || String(i + 1),
      label: opt.text,
      personaTagId: opt.per_tag_code,
    })),
  }));

  return {
    ...summary,
    questionsCount: questions.length,
    duration: formatEstimatedDuration(questions.length),
    questions,
  };
}

/**
 * 提交測驗答案：依選項計分得出 personaTag，呼叫 Supabase RPC submit_quiz 寫入結果與發金幣
 * @param {string} quizId - 測驗代碼
 * @param {Record<string, string>} answers - { [questionId]: optionId }
 */
export async function submitQuiz(quizId, answers) {
  let optMap = optionTagCache.get(quizId);
  if (!optMap) {
    const detail = await supabaseQuiz.getQuiz(quizId);
    optMap = cacheOptionsFromDetail(detail.code, detail.questions);
  }

  // 統計選項對應的 per_tag_code 票數（供計分與價值觀光譜百分比使用）
  const quizTagCodes = QUIZ_TAG_CODES[quizId] || [];
  const counts = new Map();
  for (const code of quizTagCodes) {
    counts.set(code, 0);
  }
  let totalVotes = 0;
  for (const optionId of Object.values(answers || {})) {
    const tagCode = optMap.get(String(optionId));
    if (tagCode) {
      counts.set(tagCode, (counts.get(tagCode) || 0) + 1);
      totalVotes += 1;
    }
  }

  let winnerTagCode = null;
  let maxCount = -1;
  for (const [tagCode, count] of counts.entries()) {
    if (count > maxCount) {
      maxCount = count;
      winnerTagCode = tagCode;
    }
  }

  if (!winnerTagCode) {
    // 理論上必有答案，保險起見取該份測驗第一個選項的標籤
    winnerTagCode = optMap.values().next().value || 'tag-growth';
  }

  // 換算 4 種人格百分比存進本地 quizResults.scores（之後資料庫 quiz_fills 支援後改存資料庫）
  let scores = null;
  if (totalVotes > 0) {
    scores = {};
    for (const [tagCode, count] of counts.entries()) {
      scores[tagCode] = Math.round((count / totalVotes) * 100);
    }
  }

  const reward = await supabaseQuiz.submitQuiz(quizId, winnerTagCode);
  const now = new Date().toISOString();

  lastRewardByQuiz.set(quizId, {
    coinsEarned: reward.coins_earned || [],
    alreadyClaimed: Boolean(reward.reward_already_claimed),
    time: now,
  });

  // 其他頁面目前仍讀假後端，同步一份結果與光譜分數讓結果頁／更衣室／探索頁／代表角色保持連動
  mutateState((s) => {
    const prevResult = s.quizResults.find(
      (r) => r.userId === CURRENT_USER_ID && r.quizId === quizId,
    );
    const filtered = s.quizResults.filter(
      (r) => !(r.userId === CURRENT_USER_ID && r.quizId === quizId),
    );
    const nextResults = [
      ...filtered,
      {
        userId: CURRENT_USER_ID,
        quizId,
        personaTagId: winnerTagCode,
        scores,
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
    let nextPrimary = currentPrimary;
    if (!currentPrimary || (!stillUnlocked && prevResult?.personaTagId === currentPrimary)) {
      nextPrimary = winnerTagCode;
    }
    return {
      ...s,
      users: s.users.map((u) =>
        u.id === CURRENT_USER_ID ? { ...u, primaryPersonaTagId: nextPrimary } : u,
      ),
      quizResults: nextResults,
    };
  });

  emitDataChange('quiz');

  const visual = TAG_VISUAL_META[winnerTagCode];
  return {
    quizId,
    personaTag: {
      id: winnerTagCode,
      name: visual?.name || winnerTagCode,
      personaId: visual?.personaId || 'green-apple',
      variant: visual?.variant || 'mint',
      tagline: visual?.tagline || '',
    },
    completedAt: now,
    coinsEarned: reward.coins_earned || [],
    rewardAlreadyClaimed: Boolean(reward.reward_already_claimed),
  };
}

/**
 * 查詢同一份測驗中跟自己人格契合分數最高的 3 個人格（讀 Supabase calculate 表，編號小的在前）
 */
async function fetchTopMatchedPersonas(quizCode, myPtagId, myTagCode) {
  const report = PERSONA_REPORTS[myTagCode] || null;
  const figmaMatches = report?.matches || [];
  const figmaMatchByCode = new Map(figmaMatches.map((m) => [m.targetCode, m]));

  const buildMatchCard = (targetCode, score, rankIdx) => {
    const figma = figmaMatchByCode.get(targetCode);
    const targetReport = PERSONA_REPORTS[targetCode];
    const targetVisual = TAG_VISUAL_META[targetCode];
    return {
      code: targetCode,
      name: figma?.targetName || targetReport?.name || targetVisual?.name || targetCode,
      mascot: figma?.targetMascot || targetReport?.specs?.mascot || '',
      personaId: targetReport?.personaId || targetVisual?.personaId || 'cookie',
      avatarTone: targetReport?.avatarTone || targetVisual?.variant || 'lavender',
      badge: figma?.badge || (rankIdx === 0 ? '最合拍' : rankIdx === 1 ? '默契拍檔' : '互補成長'),
      score,
      description:
        figma?.description ||
        targetReport?.quote ||
        '你們在核心價值上很有機會找到舒服的相處節奏。',
      tip: figma?.tip || targetReport?.reminder || '多分享彼此在意的小細節，讓默契自然累積。',
    };
  };

  // 從 Supabase 讀取同份測驗的 4 個人格與 calculate 分數（ptag_id <= target_tag_id）
  try {
    if (myPtagId != null) {
      const [{ data: quizTags, error: tagErr }, { data: calcRows, error: calcErr }] =
        await Promise.all([
          supabase
            .from('per_tag')
            .select('ptag_id, code, ptag_name, quiz!inner(code)')
            .eq('quiz.code', quizCode),
          supabase
            .from('calculate')
            .select('ptag_id, target_tag_id, score')
            .or(`ptag_id.eq.${myPtagId},target_tag_id.eq.${myPtagId}`),
        ]);

      if (!tagErr && !calcErr && Array.isArray(quizTags) && quizTags.length > 0 && Array.isArray(calcRows) && calcRows.length > 0) {
        const scoreMap = new Map();
        for (const row of calcRows) {
          const a = Math.min(row.ptag_id, row.target_tag_id);
          const b = Math.max(row.ptag_id, row.target_tag_id);
          scoreMap.set(`${a}:${b}`, row.score);
        }

        const figmaRankOrder = new Map(figmaMatches.map((m, i) => [m.targetCode, i]));
        const scored = quizTags
          .map((t) => {
            const a = Math.min(myPtagId, t.ptag_id);
            const b = Math.max(myPtagId, t.ptag_id);
            const score = scoreMap.get(`${a}:${b}`);
            return { code: t.code, ptagId: t.ptag_id, score };
          })
          .filter((item) => typeof item.score === 'number')
          .sort((x, y) => {
            if (y.score !== x.score) return y.score - x.score;
            const rx = figmaRankOrder.has(x.code) ? figmaRankOrder.get(x.code) : 99;
            const ry = figmaRankOrder.has(y.code) ? figmaRankOrder.get(y.code) : 99;
            if (rx !== ry) return rx - ry;
            return x.ptagId - y.ptagId;
          })
          .slice(0, 3);

        if (scored.length > 0) {
          return scored.map((item, idx) => buildMatchCard(item.code, item.score, idx));
        }
      }
    }
  } catch {
    // 若 calculate 查詢失敗則降級使用預設契合資料
  }

  return figmaMatches.slice(0, 3).map((m, idx) => buildMatchCard(m.targetCode, m.figmaScore, idx));
}

/**
 * 取得某份測驗的結果人格與完整報告資料（Supabase + 光譜分數 + calculate 契合度）
 * @param {string} quizId - 測驗代碼
 */
export async function getResult(quizId) {
  const [res, quizzes] = await Promise.all([
    supabaseQuiz.getResult(quizId),
    listQuizzes(),
  ]);

  const quiz = quizzes.find((q) => q.id === quizId) || quizzes[0] || null;
  if (!res) {
    return {
      quiz,
      completed: false,
      personaTag: null,
      report: null,
      scores: null,
      primaryPercent: null,
      spectrum: [],
      matchedPersonas: [],
      topMatches: [],
      coinsEarned: [],
      rewardAlreadyClaimed: false,
    };
  }

  const resolvedQuizCode = res.quiz_code || quiz?.id || quizId;
  const visual = TAG_VISUAL_META[res.code];
  const report = PERSONA_REPORTS[res.code] || null;
  const personaTag = {
    id: res.code,
    name: res.per_tagname || visual?.name || res.code,
    description: res.description || '',
    quizId: resolvedQuizCode,
    personaId: visual?.personaId || report?.personaId || 'green-apple',
    variant: visual?.variant || 'mint',
    tagline: visual?.tagline || '',
  };

  // 從本地假後端讀取該份測驗的各人格百分比分數（僅在人格一致時採用）
  const mockResult = getState().quizResults.find(
    (r) => r.userId === CURRENT_USER_ID && r.quizId === resolvedQuizCode,
  );
  const scores =
    mockResult?.scores && mockResult.personaTagId === res.code ? mockResult.scores : null;

  // 組成 4 個人格的光譜清單：自己的人格固定排第一，其餘 3 個依測驗順序排
  const quizTagCodes = QUIZ_TAG_CODES[resolvedQuizCode] || [];
  const orderedCodes = [
    res.code,
    ...quizTagCodes.filter((c) => c !== res.code),
  ];
  const spectrum = orderedCodes.map((code) => {
    const r = PERSONA_REPORTS[code];
    const v = TAG_VISUAL_META[code];
    return {
      code,
      name: r?.name || v?.name || code,
      personaId: r?.personaId || v?.personaId || 'cookie',
      avatarTone: r?.avatarTone || v?.variant || 'lavender',
      percent: scores && typeof scores[code] === 'number' ? scores[code] : null,
      isPrimary: code === res.code,
    };
  });

  const primaryPercent =
    scores && typeof scores[res.code] === 'number' ? scores[res.code] : null;

  // 取得推薦的 3 個人格（讀 calculate 表）與相容舊欄位的 topMatches
  const [matchedPersonas, topMatches] = await Promise.all([
    fetchTopMatchedPersonas(resolvedQuizCode, res.per_tag_id, res.code),
    (async () => {
      try {
        const matches = await getBestMatchUsers(res.code, 3);
        return matches.map((m) => {
          const mTagCode = m.primary_tag_code || m.tags?.[0]?.code;
          const mVisual = mTagCode ? TAG_VISUAL_META[mTagCode] : null;
          return {
            id: m.user_id,
            name: m.user_name,
            personaId: mVisual?.personaId || 'cookie',
            avatarBg: AVATAR_BG_BY_VARIANT[mVisual?.variant || 'lavender'] || 'bg-aurora',
            score: m.score,
          };
        });
      } catch {
        return [];
      }
    })(),
  ]);

  const completedDate = res.completed_at
    ? res.completed_at.slice(0, 10).replaceAll('-', '.')
    : new Date().toISOString().slice(0, 10).replaceAll('-', '.');

  const lastReward = lastRewardByQuiz.get(quizId) || null;

  return {
    quiz,
    completed: true,
    completedDate,
    personaTag,
    report,
    scores,
    primaryPercent,
    spectrum,
    matchedPersonas,
    topMatches,
    coinsEarned: lastReward?.coinsEarned || [],
    rewardAlreadyClaimed: Boolean(lastReward?.alreadyClaimed),
  };
}

/**
 * 列出目前使用者已解鎖的所有人格（Supabase gets 表＋equips 穿搭）
 */
export async function listUnlockedPersonas() {
  const rows = await supabaseQuiz.listUnlockedPersonas();

  // 依解鎖時間由新到舊排序（src/api/quiz.ts 回傳升冪，反轉後最新在前）
  const orderedRows = [...rows].reverse();
  const outfits = await Promise.all(
    orderedRows.map((row) => getOutfit(row.code).catch(() => ({}))),
  );

  const unlockedTags = orderedRows.map((row, idx) => {
    const visual = TAG_VISUAL_META[row.code];
    return {
      id: row.code,
      name: row.per_tagname || visual?.name || row.code,
      description: row.description || '',
      quizId: row.quiz_code,
      personaId: visual?.personaId || 'green-apple',
      variant: visual?.variant || 'mint',
      tagline: visual?.tagline || '',
      outfit: outfits[idx] || {},
    };
  });

  return {
    unlockedPersonaIds: [...new Set(unlockedTags.map((t) => t.personaId))],
    unlockedTagIds: [...new Set(unlockedTags.map((t) => t.id))],
    unlockedTags,
  };
}
