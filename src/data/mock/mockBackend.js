/**
 * 共用假後端（唯一資料來源，支援多帳號隔離，模仿 Supabase Auth 形狀）
 * - 每個帳號的狀態存於記憶體與 localStorage (key: mmbubble-mock-v2:<userId>)
 * - 帳號清單存於 localStorage (key: mmbubble-accounts)，內建示範帳號 demo@test.com / demo1234
 * - 登入狀態存於 localStorage (key: mmbubble-session)：{ userId, email }
 * - 提供 subscribe(listener) 讓所有頁面在資料或帳號變動時自動同步
 * - 絕不 import Supabase；未來換真 API 時只需替換 src/data/api/*.js
 */

export const STORAGE_KEY_PREFIX = 'mmbubble-mock-v2';
export const LEGACY_STORAGE_PREFIX = 'mmbubble-mock-v1';
export const ACCOUNTS_STORAGE_KEY = 'mmbubble-accounts';
export const SESSION_STORAGE_KEY = 'mmbubble-session';
export const DEMO_EMAIL = 'demo@test.com';
export const DEMO_PASSWORD = 'demo1234';
export const DEMO_USER_ID = '00000000-0000-4000-8000-000000000001';
export const CURRENT_USER_ID = 'me';
export const STARTER_ITEMS = ['daisy', 'striped-scarf'];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

export function isValidEmail(email) {
  return EMAIL_REGEX.test(normalizeEmail(email));
}

function generateUuid() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.floor(Math.random() * 16);
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function getAccountStorageKey(userId) {
  return `${STORAGE_KEY_PREFIX}:${userId}`;
}

// 一次性清理：改版為 Email + UUID 登入後，清除所有舊版 mmbubble-mock-v1* 與非 email 帳號資料並登出
if (typeof window !== 'undefined') {
  try {
    let hadLegacyData = false;
    const keysToRemove = [];
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const k = window.localStorage.key(i);
      if (k && (k === LEGACY_STORAGE_PREFIX || k.startsWith(`${LEGACY_STORAGE_PREFIX}:`))) {
        keysToRemove.push(k);
      }
    }
    if (keysToRemove.length > 0) {
      hadLegacyData = true;
      keysToRemove.forEach((k) => window.localStorage.removeItem(k));
    }

    const rawAccounts = window.localStorage.getItem(ACCOUNTS_STORAGE_KEY);
    if (rawAccounts) {
      try {
        const parsedAccounts = JSON.parse(rawAccounts);
        const hasInvalid =
          !Array.isArray(parsedAccounts) ||
          parsedAccounts.some(
            (a) => !a || typeof a.userId !== 'string' || !isValidEmail(a.email),
          );
        if (hasInvalid) {
          hadLegacyData = true;
          window.localStorage.removeItem(ACCOUNTS_STORAGE_KEY);
        }
      } catch {
        hadLegacyData = true;
        window.localStorage.removeItem(ACCOUNTS_STORAGE_KEY);
      }
    }

    const rawSession = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (rawSession) {
      try {
        const parsedSession = JSON.parse(rawSession);
        if (
          hadLegacyData ||
          !parsedSession ||
          typeof parsedSession.userId !== 'string' ||
          !isValidEmail(parsedSession.email)
        ) {
          window.localStorage.removeItem(SESSION_STORAGE_KEY);
        }
      } catch {
        window.localStorage.removeItem(SESSION_STORAGE_KEY);
      }
    } else if (hadLegacyData) {
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

/** 模擬 API 300–600ms 延遲 */
export function mockDelay(minMs = 300, maxMs = 600) {
  const ms = Math.floor(Math.random() * (maxMs - minMs + 1)) + minMs;
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function getMockQueryMode() {
  if (typeof window === 'undefined') return 'normal';
  return new URLSearchParams(window.location.search).get('mock') || 'normal';
}

function buildInitialState() {
  return {
    users: [
      {
        id: 'me',
        name: '小沐',
        gender: 'unspecified',
        birthDate: '2003-06-18',
        city: '台北市',
        bio: '喜歡散步、熱拿鐵，還有慢慢認識一個人。',
        photoUrl: null,
        coins: 280,
        primaryPersonaTagId: 'tag-growth',
      },
      {
        id: 'ayang',
        name: '阿楊',
        gender: 'male',
        birthDate: '2003-05-12',
        city: '台北市',
        bio: '喜歡一起散步，也珍惜各自發呆的時間。',
        photoUrl: null,
        coins: 190,
        primaryPersonaTagId: 'tag-loyalty',
      },
      {
        id: 'xiaomu',
        name: '小晴',
        gender: 'female',
        birthDate: '2002-09-20',
        city: '新北市',
        bio: '週末喜歡找安靜的咖啡店看書，期待一起慢慢成長。',
        photoUrl: null,
        coins: 210,
        primaryPersonaTagId: 'tag-growth',
      },
      {
        id: 'chenxi',
        name: '晨曦',
        gender: 'female',
        birthDate: '2001-11-03',
        city: '台中市',
        bio: '相信真誠溝通勝過猜心，喜歡一起規劃小旅行。',
        photoUrl: null,
        coins: 160,
        primaryPersonaTagId: 'tag-commitment',
      },
      {
        id: 'anan',
        name: '安安',
        gender: 'female',
        birthDate: '2003-02-14',
        city: '台北市',
        bio: '「各自充電，再一起分享」是我的理想相處。',
        photoUrl: null,
        coins: 240,
        primaryPersonaTagId: 'tag-growth',
      },
      {
        id: 'acheng',
        name: '阿澄',
        gender: 'male',
        birthDate: '2002-07-08',
        city: '新北市',
        bio: '喜歡找間安靜的咖啡店，各自看書也彼此陪伴。',
        photoUrl: null,
        coins: 180,
        primaryPersonaTagId: 'tag-sharing',
      },
      {
        id: 'xiaoyan',
        name: '小言',
        gender: 'male',
        birthDate: '2002-04-21',
        city: '台北市',
        bio: '嚮往穩定的關係，從日常的小事開始認識彼此。',
        photoUrl: null,
        coins: 200,
        primaryPersonaTagId: 'tag-commitment',
      },
      {
        id: 'xiaoyu',
        name: '小嶼',
        gender: 'unspecified',
        birthDate: '2003-08-30',
        city: '高雄市',
        bio: '喜歡保留自己的節奏，也期待有一起分享的人。',
        photoUrl: null,
        coins: 150,
        primaryPersonaTagId: 'tag-personal-autonomy',
      },
      {
        id: 'xiaolin',
        name: '小林',
        gender: 'female',
        birthDate: '2002-12-05',
        city: '台北市',
        bio: '週末喜歡看展覽、逛市集。',
        photoUrl: null,
        coins: 220,
        primaryPersonaTagId: 'tag-personal-autonomy',
      },
      {
        id: 'xiaoxu',
        name: '小許',
        gender: 'male',
        birthDate: '2001-03-19',
        city: '桃園市',
        bio: '喜歡分享歌單，用音樂認識世界。',
        photoUrl: null,
        coins: 170,
        primaryPersonaTagId: 'tag-explore',
      },
    ],

    quizzes: [
      {
        id: 'intimacy',
        name: '親密關係與承諾價值',
        shortName: '親密關係與承諾',
        category: 'intimacy',
        description: '你理想中的親密，會是什麼模樣？',
      },
      {
        id: 'equality',
        name: '平等與性別角色價值',
        shortName: '平等與性別角色',
        category: 'conflict',
        description: '在關係裡，找到彼此舒服的位置。',
      },
      {
        id: 'finance',
        name: '金錢與經濟價值',
        shortName: '金錢與經濟',
        category: 'money',
        description: '從金錢選擇，看見你的安心感。',
      },
      {
        id: 'family',
        name: '家庭與未來生涯價值',
        shortName: '家庭與未來生涯',
        category: 'family',
        description: '關於家、未來與想一起走的路。',
      },
      {
        id: 'autonomy',
        name: '自主、個人自由與成長價值',
        shortName: '自主與成長',
        category: 'growth',
        description: '靠近彼此，也保留自己的光。',
      },
    ],

    personaTags: [
      // Quiz 01: intimacy
      {
        id: 'tag-commitment',
        name: '長期承諾型',
        description: '重視長遠穩定的關係承諾，願意一起規劃未來。',
        tagline: '像拱門，穩穩守護彼此的長久承諾',
        quizId: 'intimacy',
        personaId: 'cookie',
        variant: 'rose',
        opener: '我也比較喜歡穩定長久的相處！你理想中的兩人日常是什麼樣子？',
      },
      {
        id: 'tag-loyalty',
        name: '忠誠共識型',
        description: '對信任與界線有清楚共識，真誠溝通勝過猜心。',
        tagline: '像交集圈，在交會處建立最深的信任',
        quizId: 'intimacy',
        personaId: 'ladybug',
        variant: 'rose',
        opener: '我也覺得信任跟界線講清楚最安心～你最看重關係裡的哪種默契？',
      },
      {
        id: 'tag-rel-autonomy',
        name: '關係自主型',
        description: '不急著被標籤框住，順著彼此的步調自然靠近。',
        tagline: '像雲團，輕盈自在地陪在彼此身旁',
        quizId: 'intimacy',
        personaId: 'star',
        variant: 'blue',
        opener: '很喜歡不急著定義、自然相處的節奏～你平常最放鬆的時刻是什麼時候？',
      },
      {
        id: 'tag-growth',
        name: '共同成長型',
        description: '相信好的關係不是找到完美的人，而是陪彼此慢慢成為更喜歡的自己。',
        tagline: '像疊疊石，一層一層一起長高',
        quizId: 'intimacy',
        personaId: 'green-apple',
        variant: 'mint',
        opener: '看到你也重視一起成長！最近有沒有在學什麼有趣的新東西？',
      },

      // Quiz 02: equality
      {
        id: 'tag-equality',
        name: '平等共決型',
        description: '大事小事都一起討論，重視彼此對等的參與感。',
        tagline: '像方方，穩穩承接彼此的平等',
        quizId: 'equality',
        personaId: 'octopus',
        variant: 'lavender',
        opener: '很喜歡凡事都能好好商量的關係～你覺得最舒服的溝通方式是什麼？',
      },
      {
        id: 'tag-division',
        name: '能力分工型',
        description: '依各自擅長自然分工，讓兩人合作更有默契。',
        tagline: '像對半圓，互補成最剛好的圓',
        quizId: 'equality',
        personaId: 'cheese-wedge',
        variant: 'peach',
        opener: '覺得依各自擅長分工超有效率！生活裡你最拿手的小技能是什麼？',
      },
      {
        id: 'tag-traditional',
        name: '傳統角色型',
        description: '喜歡清晰溫馨的照顧分工，彼此都知道怎麼付出。',
        tagline: '像小屋，給彼此最安穩的歸屬感',
        quizId: 'equality',
        personaId: 'bear',
        variant: 'peach',
        opener: '喜歡溫暖又有安全感的相處～平常你都怎麼表達對一個人的在乎？',
      },
      {
        id: 'tag-individual-dev',
        name: '個別發展型',
        description: '鼓勵彼此追逐目標，在各自領域閃閃發亮。',
        tagline: '像長條條，筆直朝向自己的方向前行',
        quizId: 'equality',
        personaId: 'arrow',
        variant: 'peach',
        opener: '很欣賞彼此支持夢想的關係！你今年最想完成的一個目標是什麼？',
      },

      // Quiz 03: finance
      {
        id: 'tag-security',
        name: '安全保障型',
        description: '重視儲蓄與風險規劃，踏實感是關係的底氣。',
        tagline: '像盾盾，為未來的生活撐起安心感',
        quizId: 'finance',
        personaId: 'squirrel',
        variant: 'blue',
        opener: '我也覺得對未來有規劃讓人很安心！你平常有什麼理財小習慣嗎？',
      },
      {
        id: 'tag-sharing',
        name: '共享互助型',
        description: '願意互相體諒與分擔，把彼此放在心上。',
        tagline: '像花瓣，溫柔地彼此分享與互助',
        quizId: 'finance',
        personaId: 'peach',
        variant: 'peach',
        opener: '喜歡兩個人互相照應的感覺！最近有沒有什麼想一起完成的小事？',
      },
      {
        id: 'tag-fin-autonomy',
        name: '財務自主型',
        description: '保持清楚的財務邊界，讓關係更單純輕鬆。',
        tagline: '像三角，結構清晰又彼此尊重',
        quizId: 'finance',
        personaId: 'cube',
        variant: 'lavender',
        opener: '財務各自獨立真的相處起來很輕鬆～你平常最願意把預算花在什麼體驗上？',
      },
      {
        id: 'tag-quality',
        name: '品質體驗型',
        description: '願意為喜歡的生活質感與回憶投資。',
        tagline: '像鑽石，把每個日常過得閃閃發亮',
        quizId: 'finance',
        personaId: 'sun',
        variant: 'rose',
        opener: '週末去安靜咖啡店看書聽起來超棒！你最近有推薦的口袋名單嗎？',
      },

      // Quiz 04: family
      {
        id: 'tag-family',
        name: '家庭連結型',
        description: '珍惜與家人和重要的人之間的緊密情感。',
        tagline: '像串串，把溫暖的連結串在一起',
        quizId: 'family',
        personaId: 'capybara',
        variant: 'mint',
        opener: '感覺你是很溫暖重感情的人！休假時通常會怎麼陪家人或朋友？',
      },
      {
        id: 'tag-career',
        name: '生涯發展型',
        description: '對職涯與人生藍圖充滿熱情，期待並肩打拚。',
        tagline: '像山尖，一步步走向更高的風景',
        quizId: 'family',
        personaId: 'rocket',
        variant: 'blue',
        opener: '對未來很有熱情好棒！最近工作或學習上有什麼讓你很有成就感的事嗎？',
      },
      {
        id: 'tag-ind-life',
        name: '自主生活型',
        description: '喜歡把自己的小日子過好，享受有序的日常節奏。',
        tagline: '像鵝卵石，溫潤而自足地生活著',
        quizId: 'family',
        personaId: 'avocado',
        variant: 'lavender',
        opener: '好喜歡把日常過好的感覺！你每天最有儀式感的小習慣是什麼？',
      },
      {
        id: 'tag-flexible',
        name: '彈性協調型',
        description: '面對變化不僵硬，總能一起找到折衷與新可能。',
        tagline: '像扭扭，柔軟地適應每一次轉彎',
        quizId: 'family',
        personaId: 'crab',
        variant: 'peach',
        opener: '相處保有彈性真的很重要！臨時改變計畫時你通常會怎麼應對？',
      },

      // Quiz 05: autonomy
      {
        id: 'tag-personal-autonomy',
        name: '個人自主型',
        description: '忠於自己的步調與想法，也尊重對方的獨立性。',
        tagline: '像圓點，保持完整而自在的自己',
        quizId: 'autonomy',
        personaId: 'bluebird',
        variant: 'lavender',
        opener: '很喜歡彼此都保有獨立個性的狀態！你一個人時最常做什麼充電？',
      },
      {
        id: 'tag-companion',
        name: '親密陪伴型',
        description: '喜歡膩在一起分享大小事，陪伴是最好的愛。',
        tagline: '像愛心，把溫暖的陪伴放進每個瞬間',
        quizId: 'autonomy',
        personaId: 'heart',
        variant: 'rose',
        opener: '有人一起分享日常真的好幸福！你最喜歡兩個人一起做什麼小事？',
      },
      {
        id: 'tag-privacy',
        name: '隱私界線型',
        description: '珍惜獨處與心靈空間，充電完再更溫柔地靠近。',
        tagline: '像扇貝，溫柔守護彼此的舒適界線',
        quizId: 'autonomy',
        personaId: 'crescent-moon',
        variant: 'lavender',
        opener: '我也覺得相處保有各自空間很自在～ 你通常會怎麼安排一個人的週末？',
      },
      {
        id: 'tag-explore',
        name: '共同探索型',
        description: '對世界充滿好奇，期待和同頻的人一起解鎖新體驗。',
        tagline: '像四角星，一起點亮未知的新風景',
        quizId: 'autonomy',
        personaId: 'fox',
        variant: 'mint',
        opener: '我也超愛嘗試新體驗！最近有沒有什麼很想去但還沒去過的地方？',
      },
    ],

    questions: [
      // intimacy (5 questions)
      {
        id: 'q-int-1',
        quizId: 'intimacy',
        order: 1,
        text: '如果要開始一段認真的戀愛關係，你最希望兩個人先做到什麼？',
      },
      {
        id: 'q-int-2',
        quizId: 'intimacy',
        order: 2,
        text: '當兩個人對週末的安排有不同想法時，你通常會怎麼做？',
      },
      {
        id: 'q-int-3',
        quizId: 'intimacy',
        order: 3,
        text: '面對關係中的意見不合，你最重視哪一種溝通方式？',
      },
      {
        id: 'q-int-4',
        quizId: 'intimacy',
        order: 4,
        text: '當對方因為工作或學業忙碌而較少回覆時，你心裡的第一反應是？',
      },
      {
        id: 'q-int-5',
        quizId: 'intimacy',
        order: 5,
        text: '對你來說，一段健康長久的親密關係最像哪一種狀態？',
      },
      // equality (5 questions)
      {
        id: 'q-eq-1',
        quizId: 'equality',
        order: 1,
        text: '兩個人決定要一起出遊時，你最習慣怎麼分配行前準備？',
      },
      {
        id: 'q-eq-2',
        quizId: 'equality',
        order: 2,
        text: '當彼此對生活習慣有不同期待時，你會傾向怎麼處理？',
      },
      {
        id: 'q-eq-3',
        quizId: 'equality',
        order: 3,
        text: '同居或一起整理空間時，家務分工你最認同哪一種？',
      },
      {
        id: 'q-eq-4',
        quizId: 'equality',
        order: 4,
        text: '遇到重大決定（例如搬家或轉職）時，你希望伴侶扮演什麼角色？',
      },
      {
        id: 'q-eq-5',
        quizId: 'equality',
        order: 5,
        text: '對於「男女在關係中應該扮演的角色」，你的看法比較接近？',
      },
      // finance (5 questions)
      {
        id: 'q-fin-1',
        quizId: 'finance',
        order: 1,
        text: '約會或旅行的開銷，你覺得哪種方式最自在？',
      },
      {
        id: 'q-fin-2',
        quizId: 'finance',
        order: 2,
        text: '拿到一筆意外獎金時，你第一個想到的用途是？',
      },
      {
        id: 'q-fin-3',
        quizId: 'finance',
        order: 3,
        text: '如果兩個人計畫一起存一筆旅行基金，你偏好怎麼執行？',
      },
      {
        id: 'q-fin-4',
        quizId: 'finance',
        order: 4,
        text: '當發現彼此的消費習慣不太一樣時，你會怎麼面對？',
      },
      {
        id: 'q-fin-5',
        quizId: 'finance',
        order: 5,
        text: '對你而言，金錢在親密關係中最重要的意義是？',
      },
      // family (5 questions)
      {
        id: 'q-fam-1',
        quizId: 'family',
        order: 1,
        text: '想像五年後的生活畫面，哪個元素對你最重要？',
      },
      {
        id: 'q-fam-2',
        quizId: 'family',
        order: 2,
        text: '如果工作或學習需要換城市，你會怎麼和另一半討論？',
      },
      {
        id: 'q-fam-3',
        quizId: 'family',
        order: 3,
        text: '連假或過節時，你理想中的安排比較偏向哪一種？',
      },
      {
        id: 'q-fam-4',
        quizId: 'family',
        order: 4,
        text: '談到「未來的家」時，你最先在意的條件是什麼？',
      },
      {
        id: 'q-fam-5',
        quizId: 'family',
        order: 5,
        text: '當職涯節奏與家庭時間發生衝突，你會傾向如何取捨？',
      },
      // autonomy (5 questions)
      {
        id: 'q-aut-1',
        quizId: 'autonomy',
        order: 1,
        text: '忙碌了一整週，最讓你感到被愛的是哪一種週末？',
      },
      {
        id: 'q-aut-2',
        quizId: 'autonomy',
        order: 2,
        text: '關於彼此的手機與私人空間，你的想法比較接近？',
      },
      {
        id: 'q-aut-3',
        quizId: 'autonomy',
        order: 3,
        text: '當你想要自己一個人安靜待著時，你希望對方怎麼回應？',
      },
      {
        id: 'q-aut-4',
        quizId: 'autonomy',
        order: 4,
        text: '各自和朋友聚會時，你最舒服的報備頻率是？',
      },
      {
        id: 'q-aut-5',
        quizId: 'autonomy',
        order: 5,
        text: '進入一段關係後，你最希望能保留哪一部分的自己？',
      },
    ],

    options: [
      // q-int-1
      { id: 'opt-int-1a', questionId: 'q-int-1', text: '確認彼此都願意，認真經營長久的關係。', personaTagId: 'tag-commitment' },
      { id: 'opt-int-1b', questionId: 'q-int-1', text: '對關係的忠誠與界線，有明確的共識。', personaTagId: 'tag-loyalty' },
      { id: 'opt-int-1c', questionId: 'q-int-1', text: '保有自己的節奏，不急著定義關係。', personaTagId: 'tag-rel-autonomy' },
      { id: 'opt-int-1d', questionId: 'q-int-1', text: '一起成長，成為比昨天更好的自己。', personaTagId: 'tag-growth' },
      // q-int-2
      { id: 'opt-int-2a', questionId: 'q-int-2', text: '先討論出兩個人都開心的共同行程。', personaTagId: 'tag-commitment' },
      { id: 'opt-int-2b', questionId: 'q-int-2', text: '把彼此的需求講清楚，找到都舒服的折衷。', personaTagId: 'tag-loyalty' },
      { id: 'opt-int-2c', questionId: 'q-int-2', text: '各自做想做的事，晚上再一起分享日常。', personaTagId: 'tag-rel-autonomy' },
      { id: 'opt-int-2d', questionId: 'q-int-2', text: '嘗試看看對方喜歡的活動，一起拓展新體驗。', personaTagId: 'tag-growth' },
      // q-int-3
      { id: 'opt-int-3a', questionId: 'q-int-3', text: '先確認彼此依然在乎對方，再一起找解法。', personaTagId: 'tag-commitment' },
      { id: 'opt-int-3b', questionId: 'q-int-3', text: '當下坦誠說出底線與感受，不讓誤會隔夜。', personaTagId: 'tag-loyalty' },
      { id: 'opt-int-3c', questionId: 'q-int-3', text: '先各自冷靜沉澱，整理好想法再深談。', personaTagId: 'tag-rel-autonomy' },
      { id: 'opt-int-3d', questionId: 'q-int-3', text: '把每次分歧當作更了解彼此的練習。', personaTagId: 'tag-growth' },
      // q-int-4
      { id: 'opt-int-4a', questionId: 'q-int-4', text: '期待對方提前說一聲，讓我知道我們依然穩定。', personaTagId: 'tag-commitment' },
      { id: 'opt-int-4b', questionId: 'q-int-4', text: '相信對方正在專心做事，有空自然會分享。', personaTagId: 'tag-loyalty' },
      { id: 'opt-int-4c', questionId: 'q-int-4', text: '剛好享受自己的時間，不覺得需要時時報備。', personaTagId: 'tag-rel-autonomy' },
      { id: 'opt-int-4d', questionId: 'q-int-4', text: '傳一句加油鼓勵，忙完再一起聊聊彼此的收穫。', personaTagId: 'tag-growth' },
      // q-int-5
      { id: 'opt-int-5a', questionId: 'q-int-5', text: '有明確的未來藍圖，一起走向下個階段。', personaTagId: 'tag-commitment' },
      { id: 'opt-int-5b', questionId: 'q-int-5', text: '彼此真誠透明，不猜忌也不試探。', personaTagId: 'tag-loyalty' },
      { id: 'opt-int-5c', questionId: 'q-int-5', text: '輕鬆自在不綁架，靠喜歡而不是規則維繫。', personaTagId: 'tag-rel-autonomy' },
      { id: 'opt-int-5d', questionId: 'q-int-5', text: '互相啟發，讓彼此都變成更溫柔成熟的大人。', personaTagId: 'tag-growth' },
      // q-eq-1
      { id: 'opt-eq-1a', questionId: 'q-eq-1', text: '一起討論行程，每個決定都共同參與。', personaTagId: 'tag-equality' },
      { id: 'opt-eq-1b', questionId: 'q-eq-1', text: '一個找美食、一個訂交通，各展所長。', personaTagId: 'tag-division' },
      { id: 'opt-eq-1c', questionId: 'q-eq-1', text: '習慣由一方主導規劃，另一方貼心協助。', personaTagId: 'tag-traditional' },
      { id: 'opt-eq-1d', questionId: 'q-eq-1', text: '各自安排想去的點，中間再集合分享。', personaTagId: 'tag-individual-dev' },
      // q-eq-2
      { id: 'opt-eq-2a', questionId: 'q-eq-2', text: '坐下來公平討論，一起制定兩人的規則。', personaTagId: 'tag-equality' },
      { id: 'opt-eq-2b', questionId: 'q-eq-2', text: '依彼此在意程度自然分工負責。', personaTagId: 'tag-division' },
      { id: 'opt-eq-2c', questionId: 'q-eq-2', text: '照彼此熟悉的照顧方式互相體貼。', personaTagId: 'tag-traditional' },
      { id: 'opt-eq-2d', questionId: 'q-eq-2', text: '尊重差異，讓彼此保有原本的習慣。', personaTagId: 'tag-individual-dev' },
      // q-eq-3
      { id: 'opt-eq-3a', questionId: 'q-eq-3', text: '項目攤開來輪流做，誰也不吃虧。', personaTagId: 'tag-equality' },
      { id: 'opt-eq-3b', questionId: 'q-eq-3', text: '依擅長程度認領，比如一個煮飯一個洗碗。', personaTagId: 'tag-division' },
      { id: 'opt-eq-3c', questionId: 'q-eq-3', text: '自然形成主內主外的默契，互相感謝。', personaTagId: 'tag-traditional' },
      { id: 'opt-eq-3d', questionId: 'q-eq-3', text: '各自顧好自己的區域，公共空間輕鬆處理。', personaTagId: 'tag-individual-dev' },
      // q-eq-4
      { id: 'opt-eq-4a', questionId: 'q-eq-4', text: '站在平等立場，把所有優缺點一起攤開評估。', personaTagId: 'tag-equality' },
      { id: 'opt-eq-4b', questionId: 'q-eq-4', text: '負責蒐集不同面向資訊，互補盲點。', personaTagId: 'tag-division' },
      { id: 'opt-eq-4c', questionId: 'q-eq-4', text: '給予堅定依靠，或由更有經驗的一方領航。', personaTagId: 'tag-traditional' },
      { id: 'opt-eq-4d', questionId: 'q-eq-4', text: '尊重當事人的最終選擇，並在旁全力支持。', personaTagId: 'tag-individual-dev' },
      // q-eq-5
      { id: 'opt-eq-5a', questionId: 'q-eq-5', text: '不該被性別框住，所有權利義務都平等。', personaTagId: 'tag-equality' },
      { id: 'opt-eq-5b', questionId: 'q-eq-5', text: '看個人專長與時間分配，不照刻板印象走。', personaTagId: 'tag-division' },
      { id: 'opt-eq-5c', questionId: 'q-eq-5', text: '傳統互補的相處方式其實也很有安全感。', personaTagId: 'tag-traditional' },
      { id: 'opt-eq-5d', questionId: 'q-eq-5', text: '每個人都是獨立個體，先活出自己最重要。', personaTagId: 'tag-individual-dev' },
      // q-fin-1
      { id: 'opt-fin-1a', questionId: 'q-fin-1', text: '先抓好預算上限，玩得開心也安心。', personaTagId: 'tag-security' },
      { id: 'opt-fin-1b', questionId: 'q-fin-1', text: '互請輪流付，不計較零頭、互相照應。', personaTagId: 'tag-sharing' },
      { id: 'opt-fin-1c', questionId: 'q-fin-1', text: '清楚 AA 或各自負擔，最沒有心理壓力。', personaTagId: 'tag-fin-autonomy' },
      { id: 'opt-fin-1d', questionId: 'q-fin-1', text: '遇到喜歡的餐廳或體驗就大方享受。', personaTagId: 'tag-quality' },
      // q-fin-2
      { id: 'opt-fin-2a', questionId: 'q-fin-2', text: '先存起來當作緊急預備金或長期投資。', personaTagId: 'tag-security' },
      { id: 'opt-fin-2b', questionId: 'q-fin-2', text: '拿一部分請重要的人吃頓好料。', personaTagId: 'tag-sharing' },
      { id: 'opt-fin-2c', questionId: 'q-fin-2', text: '放進自己的獨立帳戶自由運用。', personaTagId: 'tag-fin-autonomy' },
      { id: 'opt-fin-2d', questionId: 'q-fin-2', text: '升級平常很想買的質感好物或去旅行。', personaTagId: 'tag-quality' },
      // q-fin-3
      { id: 'opt-fin-3a', questionId: 'q-fin-3', text: '訂定每月固定儲蓄目標，按表操課最踏實。', personaTagId: 'tag-security' },
      { id: 'opt-fin-3b', questionId: 'q-fin-3', text: '依彼此收入比例投入，一起分擔也互相體諒。', personaTagId: 'tag-sharing' },
      { id: 'opt-fin-3c', questionId: 'q-fin-3', text: '各自存好自己的旅費，出發前再對齊預算。', personaTagId: 'tag-fin-autonomy' },
      { id: 'opt-fin-3d', questionId: 'q-fin-3', text: '為了住好飯店、吃美食，願意多存一點預算。', personaTagId: 'tag-quality' },
      // q-fin-4
      { id: 'opt-fin-4a', questionId: 'q-fin-4', text: '一起記帳盤點，找出讓雙方都安心的平衡。', personaTagId: 'tag-security' },
      { id: 'opt-fin-4b', questionId: 'q-fin-4', text: '聊聊彼此在意的花費，互相包容調整。', personaTagId: 'tag-sharing' },
      { id: 'opt-fin-4c', questionId: 'q-fin-4', text: '只要不影響共同支出，各自怎麼花都尊重。', personaTagId: 'tag-fin-autonomy' },
      { id: 'opt-fin-4d', questionId: 'q-fin-4', text: '分享好物背後的體驗價值，一起品味生活。', personaTagId: 'tag-quality' },
      // q-fin-5
      { id: 'opt-fin-5a', questionId: 'q-fin-5', text: '抵禦未知風險的底氣與長遠安全感。', personaTagId: 'tag-security' },
      { id: 'opt-fin-5b', questionId: 'q-fin-5', text: '互相照顧、把日子一起過暖的能量。', personaTagId: 'tag-sharing' },
      { id: 'opt-fin-5c', questionId: 'q-fin-5', text: '讓彼此保持平等與自由選擇的獨立空間。', personaTagId: 'tag-fin-autonomy' },
      { id: 'opt-fin-5d', questionId: 'q-fin-5', text: '把普通日常變成閃亮回憶的魔法。', personaTagId: 'tag-quality' },
      // q-fam-1
      { id: 'opt-fam-1a', questionId: 'q-fam-1', text: '有溫暖的家與常常相聚的親友。', personaTagId: 'tag-family' },
      { id: 'opt-fam-1b', questionId: 'q-fam-1', text: '在喜歡的領域闖出一番成績。', personaTagId: 'tag-career' },
      { id: 'opt-fam-1c', questionId: 'q-fam-1', text: '擁有從容有序、屬於自己的生活節奏。', personaTagId: 'tag-ind-life' },
      { id: 'opt-fam-1d', questionId: 'q-fam-1', text: '保持彈性，隨階段一起調整最舒服的方式。', personaTagId: 'tag-flexible' },
      // q-fam-2
      { id: 'opt-fam-2a', questionId: 'q-fam-2', text: '優先考慮能不能離家人與伴侶近一點。', personaTagId: 'tag-family' },
      { id: 'opt-fam-2b', questionId: 'q-fam-2', text: '把握職涯好機會，彼此支持一起成長。', personaTagId: 'tag-career' },
      { id: 'opt-fam-2c', questionId: 'q-fam-2', text: '先評估自己在那個城市的生活品質。', personaTagId: 'tag-ind-life' },
      { id: 'opt-fam-2d', questionId: 'q-fam-2', text: '先試試看遠距或雙城，再滾動式調整。', personaTagId: 'tag-flexible' },
      // q-fam-3
      { id: 'opt-fam-3a', questionId: 'q-fam-3', text: '回家陪家人吃飯聊天，享受團聚的熱鬧。', personaTagId: 'tag-family' },
      { id: 'opt-fam-3b', questionId: 'q-fam-3', text: '趁空檔進修充電，或規劃下階段目標。', personaTagId: 'tag-career' },
      { id: 'opt-fam-3c', questionId: 'q-fam-3', text: '把家裡整理得舒舒服服，慢慢過自己的小日子。', personaTagId: 'tag-ind-life' },
      { id: 'opt-fam-3d', questionId: 'q-fam-3', text: '看當時心情與體力，要出門或宅在家都可以。', personaTagId: 'tag-flexible' },
      // q-fam-4
      { id: 'opt-fam-4a', questionId: 'q-fam-4', text: '有大客廳和大餐桌，能讓親友隨時來作客。', personaTagId: 'tag-family' },
      { id: 'opt-fam-4b', questionId: 'q-fam-4', text: '交通便利、有專屬書房能專心衝刺事業。', personaTagId: 'tag-career' },
      { id: 'opt-fam-4c', questionId: 'q-fam-4', text: '採光安靜、動線順手，每天待著都療癒。', personaTagId: 'tag-ind-life' },
      { id: 'opt-fam-4d', questionId: 'q-fam-4', text: '不一定急著定居，隨人生階段換地方也很好。', personaTagId: 'tag-flexible' },
      // q-fam-5
      { id: 'opt-fam-5a', questionId: 'q-fam-5', text: '重要時刻一定把家人與伴侶擺在第一位。', personaTagId: 'tag-family' },
      { id: 'opt-fam-5b', questionId: 'q-fam-5', text: '先全力完成眼前的職涯突破，再好好補償。', personaTagId: 'tag-career' },
      { id: 'opt-fam-5c', questionId: 'q-fam-5', text: '建立清楚的工作與下班界線，兩邊都穩穩顧好。', personaTagId: 'tag-ind-life' },
      { id: 'opt-fam-5d', questionId: 'q-fam-5', text: '和伴侶隨時溝通信號，動態調整重心比例。', personaTagId: 'tag-flexible' },
      // q-aut-1
      { id: 'opt-aut-1a', questionId: 'q-aut-1', text: '各自安排想做的事，互不打擾也很信任。', personaTagId: 'tag-personal-autonomy' },
      { id: 'opt-aut-1b', questionId: 'q-aut-1', text: '整天黏在一起追劇、散步、聊廢話。', personaTagId: 'tag-companion' },
      { id: 'opt-aut-1c', questionId: 'q-aut-1', text: '各自安靜充電，晚上再分享今天的靈感。', personaTagId: 'tag-privacy' },
      { id: 'opt-aut-1d', questionId: 'q-aut-1', text: '一起去沒去過的小店或戶外探險。', personaTagId: 'tag-explore' },
      // q-aut-2
      { id: 'opt-aut-2a', questionId: 'q-aut-2', text: '每個人都該有完全獨立的個人領域。', personaTagId: 'tag-personal-autonomy' },
      { id: 'opt-aut-2b', questionId: 'q-aut-2', text: '彼此透明分享，沒什麼不能讓對方知道。', personaTagId: 'tag-companion' },
      { id: 'opt-aut-2c', questionId: 'q-aut-2', text: '信任彼此但保留隱私界線最舒服。', personaTagId: 'tag-privacy' },
      { id: 'opt-aut-2d', questionId: 'q-aut-2', text: '願意一起分享新鮮事，也保留各自驚喜。', personaTagId: 'tag-explore' },
      // q-aut-3
      { id: 'opt-aut-3a', questionId: 'q-aut-3', text: '完全理解並讓我照自己步調獨處。', personaTagId: 'tag-personal-autonomy' },
      { id: 'opt-aut-3b', questionId: 'q-aut-3', text: '待在同一個空間靜靜陪著我就很安心。', personaTagId: 'tag-companion' },
      { id: 'opt-aut-3c', questionId: 'q-aut-3', text: '說一聲「充完電再找我」，不追問也不焦慮。', personaTagId: 'tag-privacy' },
      { id: 'opt-aut-3d', questionId: 'q-aut-3', text: '等我休息好後，一起出門散步換個心情。', personaTagId: 'tag-explore' },
      // q-aut-4
      { id: 'opt-aut-4a', questionId: 'q-aut-4', text: '不需要頻繁報備，回家再聊聊就好。', personaTagId: 'tag-personal-autonomy' },
      { id: 'opt-aut-4b', questionId: 'q-aut-4', text: '偶爾拍張照分享當下，感覺像一起參與。', personaTagId: 'tag-companion' },
      { id: 'opt-aut-4c', questionId: 'q-aut-4', text: '出門與到家說一聲，中間專心享受聚會。', personaTagId: 'tag-privacy' },
      { id: 'opt-aut-4d', questionId: 'q-aut-4', text: '遇到有趣的店會立刻記下來，下次帶對方去。', personaTagId: 'tag-explore' },
      // q-aut-5
      { id: 'opt-aut-5a', questionId: 'q-aut-5', text: '獨立做決定的自由與原本的生活圈。', personaTagId: 'tag-personal-autonomy' },
      { id: 'opt-aut-5b', questionId: 'q-aut-5', text: '和對方分享每個小瞬間的熱情與依戀。', personaTagId: 'tag-companion' },
      { id: 'opt-aut-5c', questionId: 'q-aut-5', text: '下班後能獨自放空沉澱的心靈角落。', personaTagId: 'tag-privacy' },
      { id: 'opt-aut-5d', questionId: 'q-aut-5', text: '對世界保持好奇、不斷嘗試新事物的好奇心。', personaTagId: 'tag-explore' },
    ],

    quizResults: [
      // me: 預設完成 1 份（intimacy → 共同成長型），並保留原本圖鑑展示時若後續測驗解鎖的基礎
      { userId: 'me', quizId: 'intimacy', personaTagId: 'tag-growth', time: '2026-12-02T10:00:00Z' },

      // ayang (阿楊): 交集圈(忠誠共識型) + 共享互助型 + 隱私界線型
      { userId: 'ayang', quizId: 'intimacy', personaTagId: 'tag-loyalty', time: '2026-12-01T10:00:00Z' },
      { userId: 'ayang', quizId: 'finance', personaTagId: 'tag-sharing', time: '2026-12-01T11:00:00Z' },
      { userId: 'ayang', quizId: 'autonomy', personaTagId: 'tag-privacy', time: '2026-12-01T12:00:00Z' },

      // xiaomu (小沐 新北): 共同成長型 + 平等共決型 + 品質體驗型
      { userId: 'xiaomu', quizId: 'intimacy', personaTagId: 'tag-growth', time: '2026-12-01T09:00:00Z' },
      { userId: 'xiaomu', quizId: 'equality', personaTagId: 'tag-equality', time: '2026-12-01T09:30:00Z' },
      { userId: 'xiaomu', quizId: 'finance', personaTagId: 'tag-quality', time: '2026-12-01T10:00:00Z' },

      // chenxi (晨曦): 長期承諾型 + 忠誠共識型 + 共享互助型
      { userId: 'chenxi', quizId: 'intimacy', personaTagId: 'tag-commitment', time: '2026-12-01T08:00:00Z' },
      { userId: 'chenxi', quizId: 'finance', personaTagId: 'tag-sharing', time: '2026-12-01T08:30:00Z' },

      // anan (安安): 共同成長型
      { userId: 'anan', quizId: 'intimacy', personaTagId: 'tag-growth', time: '2026-12-02T08:00:00Z' },
      // acheng (阿澄): 共享互助型
      { userId: 'acheng', quizId: 'finance', personaTagId: 'tag-sharing', time: '2026-12-02T08:30:00Z' },
      // xiaoyan (小言): 長期承諾型
      { userId: 'xiaoyan', quizId: 'intimacy', personaTagId: 'tag-commitment', time: '2026-12-01T18:00:00Z' },
      // xiaoyu (小嶼): 個人自主型
      { userId: 'xiaoyu', quizId: 'autonomy', personaTagId: 'tag-personal-autonomy', time: '2026-11-30T10:00:00Z' },
      // xiaolin (小林): 個人自主型
      { userId: 'xiaolin', quizId: 'autonomy', personaTagId: 'tag-personal-autonomy', time: '2026-12-01T12:00:00Z' },
      // xiaoxu (小許): 共同探索型
      { userId: 'xiaoxu', quizId: 'autonomy', personaTagId: 'tag-explore', time: '2026-11-29T15:00:00Z' },
    ],

    compatibility: [
      { tagId: 'tag-growth', targetTagId: 'tag-loyalty', score: 94 },
      { tagId: 'tag-growth', targetTagId: 'tag-growth', score: 91 },
      { tagId: 'tag-growth', targetTagId: 'tag-commitment', score: 88 },
      { tagId: 'tag-growth', targetTagId: 'tag-rel-autonomy', score: 86 },
      { tagId: 'tag-loyalty', targetTagId: 'tag-loyalty', score: 95 },
      { tagId: 'tag-loyalty', targetTagId: 'tag-commitment', score: 93 },
      { tagId: 'tag-commitment', targetTagId: 'tag-commitment', score: 94 },
      { tagId: 'tag-equality', targetTagId: 'tag-equality', score: 92 },
      { tagId: 'tag-sharing', targetTagId: 'tag-sharing', score: 92 },
      { tagId: 'tag-sharing', targetTagId: 'tag-quality', score: 89 },
      { tagId: 'tag-privacy', targetTagId: 'tag-privacy', score: 94 },
      { tagId: 'tag-privacy', targetTagId: 'tag-personal-autonomy', score: 91 },
      { tagId: 'tag-privacy', targetTagId: 'tag-explore', score: 90 },
    ],

    requests: [
      // 收到的待審核邀請
      {
        id: 'req-anan',
        senderId: 'anan',
        receiverId: 'me',
        tagId: 'tag-privacy',
        message: '「各自充電，再一起分享」也是我的理想相處。',
        status: 'pending',
        requestTime: '2026-12-09T07:45:00Z',
        endTime: null,
      },
      {
        id: 'req-acheng',
        senderId: 'acheng',
        receiverId: 'me',
        tagId: 'tag-privacy',
        message: '你會想一起找間安靜的咖啡店，各自看書嗎？',
        status: 'pending',
        requestTime: '2026-12-09T07:25:00Z',
        endTime: null,
      },
      // 已送出並已同意（成為聊天室）
      {
        id: 'req-xiaoyan',
        senderId: 'me',
        receiverId: 'xiaoyan',
        tagId: 'tag-commitment',
        message: '我也嚮往穩定的關係，從日常的小事開始認識吧。',
        status: 'accepted',
        requestTime: '2026-12-08T10:30:00Z',
        endTime: '2026-12-08T11:00:00Z',
      },
      {
        id: 'req-xiaolin',
        senderId: 'xiaolin',
        receiverId: 'me',
        tagId: 'tag-personal-autonomy',
        message: '週末的展覽感覺很適合一起去！',
        status: 'accepted',
        requestTime: '2026-12-07T09:00:00Z',
        endTime: '2026-12-07T10:00:00Z',
      },
      {
        id: 'req-xiaoxu',
        senderId: 'me',
        receiverId: 'xiaoxu',
        tagId: 'tag-explore',
        message: '看到你也喜歡發掘獨立音樂，想交換歌單！',
        status: 'accepted',
        requestTime: '2026-12-05T14:00:00Z',
        endTime: '2026-12-05T16:00:00Z',
      },
      // 已送出但未配對
      {
        id: 'req-xiaoyu',
        senderId: 'me',
        receiverId: 'xiaoyu',
        tagId: 'tag-personal-autonomy',
        message: '喜歡保留自己的節奏，也期待有一起分享的人。',
        status: 'declined',
        requestTime: '2026-11-30T10:00:00Z',
        endTime: '2026-12-01T10:00:00Z',
      },
    ],

    rooms: [
      { id: 'room-xiaoyan', requestId: 'req-xiaoyan', createdTime: '2026-12-08T11:00:00Z' },
      { id: 'room-xiaolin', requestId: 'req-xiaolin', createdTime: '2026-12-07T10:00:00Z' },
      { id: 'room-xiaoxu', requestId: 'req-xiaoxu', createdTime: '2026-12-05T16:00:00Z' },
    ],

    messages: [
      {
        id: 'm1',
        roomId: 'room-xiaoyan',
        userId: 'xiaoyan',
        text: '我也嚮往穩定的關係，從日常的小事開始認識吧。',
        sendTime: '2026-12-09T01:30:00Z',
      },
      {
        id: 'm2',
        roomId: 'room-xiaoyan',
        userId: 'me',
        text: '我也是！比起一見鍾情，更喜歡慢慢認識一個人。',
        sendTime: '2026-12-09T01:32:00Z',
      },
      {
        id: 'm3',
        roomId: 'room-xiaoyan',
        userId: 'me',
        text: '那我們先從喜歡的週末開始？我通常會去咖啡店看書。',
        sendTime: '2026-12-09T01:35:00Z',
      },
      {
        id: 'm4',
        roomId: 'room-xiaoyan',
        userId: 'xiaoyan',
        text: '我找到一間很安靜的咖啡店 ☕️ 也許下次可以各自帶一本書。',
        sendTime: '2026-12-09T01:41:00Z',
      },
      {
        id: 'm5',
        roomId: 'room-xiaolin',
        userId: 'xiaolin',
        text: '週末的展覽感覺很適合一起去！',
        sendTime: '2026-12-08T12:00:00Z',
      },
      {
        id: 'm6',
        roomId: 'room-xiaoxu',
        userId: 'xiaoxu',
        text: '謝謝你分享的歌單，真的很喜歡。',
        sendTime: '2026-12-07T08:00:00Z',
      },
    ],

    skips: [],

    achievements: [
      {
        id: 'ach-first-quiz',
        name: '完成第一份價值觀測驗',
        description: '完成任一份價值觀心理測驗',
        rewardCoins: 20,
      },
      {
        id: 'ach-first-invite',
        name: '送出第一則破冰邀請',
        description: '向同頻的人送出第一份標籤破冰邀請',
        rewardCoins: 30,
      },
      {
        id: 'ach-first-match',
        name: '解鎖第一個聊天室',
        description: '首次配對成功並開啟私密聊天室',
        rewardCoins: 40,
      },
    ],

    earned: [
      {
        userId: 'me',
        achievementId: 'ach-first-quiz',
        time: '2026-12-02T10:00:00Z',
      },
      {
        userId: 'me',
        achievementId: 'ach-first-invite',
        time: '2026-12-05T14:00:00Z',
      },
      {
        userId: 'me',
        achievementId: 'ach-first-match',
        time: '2026-12-05T16:00:00Z',
      },
    ],

    // 泡泡幣紀錄（demo 初始總和 = 40 + 80 + 20 + 30 + 50 + 40 + 50 + 50 - 80 = 280）
    coinLedger: [
      {
        id: 'coin-demo-1',
        userId: 'me',
        amount: 40,
        reason: '新手探索見面禮',
        sourceKey: 'welcome:demo',
        time: '2026-12-01T00:00:00Z',
      },
      {
        id: 'coin-demo-2',
        userId: 'me',
        amount: 80,
        reason: '完成「親密關係與承諾」測驗',
        sourceKey: 'quiz:intimacy',
        time: '2026-12-02T10:00:00Z',
      },
      {
        id: 'coin-demo-3',
        userId: 'me',
        amount: 20,
        reason: '達成成就：完成第一份價值觀測驗',
        sourceKey: 'achievement:ach-first-quiz',
        time: '2026-12-02T10:00:01Z',
      },
      {
        id: 'coin-demo-4',
        userId: 'me',
        amount: 30,
        reason: '達成成就：送出第一則破冰邀請',
        sourceKey: 'achievement:ach-first-invite',
        time: '2026-12-05T14:00:00Z',
      },
      {
        id: 'coin-demo-5',
        userId: 'me',
        amount: 50,
        reason: '和 小許 配對成功',
        sourceKey: 'match:xiaoxu',
        time: '2026-12-05T16:00:00Z',
      },
      {
        id: 'coin-demo-6',
        userId: 'me',
        amount: 40,
        reason: '達成成就：解鎖第一個聊天室',
        sourceKey: 'achievement:ach-first-match',
        time: '2026-12-05T16:00:01Z',
      },
      {
        id: 'coin-demo-7',
        userId: 'me',
        amount: 50,
        reason: '和 小林 配對成功',
        sourceKey: 'match:xiaolin',
        time: '2026-12-07T10:00:00Z',
      },
      {
        id: 'coin-demo-8',
        userId: 'me',
        amount: 50,
        reason: '和 小言 配對成功',
        sourceKey: 'match:xiaoyan',
        time: '2026-12-08T11:00:00Z',
      },
      {
        id: 'coin-demo-9',
        userId: 'me',
        amount: -80,
        reason: '兌換 草帽',
        sourceKey: 'purchase:straw-hat',
        time: '2026-12-08T12:00:00Z',
      },
    ],

    lastQuizReward: null,
    lastMatchReward: null,

    owned: [
      { userId: 'me', itemId: 'straw-hat', time: '2026-12-01T00:00:00Z' },
      { userId: 'me', itemId: 'round-glasses', time: '2026-12-01T00:00:00Z' },
      { userId: 'me', itemId: 'daisy', time: '2026-12-01T00:00:00Z' },
      { userId: 'me', itemId: 'striped-scarf', time: '2026-12-01T00:00:00Z' },
      { userId: 'me', itemId: 'canvas-shoes', time: '2026-12-01T00:00:00Z' },
      { userId: 'me', itemId: 'white-socks', time: '2026-12-01T00:00:00Z' },
      { userId: 'me', itemId: 'camera-prop', time: '2026-12-01T00:00:00Z' },
    ],

    activeWardrobeTagId: null,

    equipped: [
      // me (共同成長型 疊疊石)
      { userId: 'me', personaTagId: 'tag-growth', slot: 'hat', itemId: 'straw-hat' },
      { userId: 'me', personaTagId: 'tag-growth', slot: 'eyes', itemId: 'round-glasses' },
      { userId: 'me', personaTagId: 'tag-growth', slot: 'shoes', itemId: 'canvas-shoes' },
      { userId: 'me', personaTagId: 'tag-growth', slot: 'hand', itemId: 'camera-prop' },

      // ayang (交集圈: 貝雷帽 + 針織圍巾 + 咖啡)
      { userId: 'ayang', personaTagId: 'tag-loyalty', slot: 'hat', itemId: 'beret' },
      { userId: 'ayang', personaTagId: 'tag-loyalty', slot: 'neck', itemId: 'knit-scarf' },
      { userId: 'ayang', personaTagId: 'tag-loyalty', slot: 'hand', itemId: 'coffee' },

      // xiaomu (疊疊石: 圓框眼鏡 + 小雛菊)
      { userId: 'xiaomu', personaTagId: 'tag-growth', slot: 'eyes', itemId: 'round-glasses' },
      { userId: 'xiaomu', personaTagId: 'tag-growth', slot: 'flower', itemId: 'daisy' },

      // chenxi (拱門: 草帽 + 相機)
      { userId: 'chenxi', personaTagId: 'tag-commitment', slot: 'hat', itemId: 'straw-hat' },
      { userId: 'chenxi', personaTagId: 'tag-commitment', slot: 'hand', itemId: 'camera-prop' },
    ],
  };
}

function buildEmptyAccountState(email) {
  const base = buildInitialState();
  return {
    ...base,
    users: base.users.map((u) =>
      u.id === CURRENT_USER_ID
        ? {
            id: CURRENT_USER_ID,
            email,
            name: '',
            gender: 'unspecified',
            birthDate: '',
            city: '',
            bio: '',
            photoUrl: null,
            coins: 0,
            primaryPersonaTagId: null,
          }
        : u,
    ),
    quizResults: base.quizResults.filter((r) => r.userId !== CURRENT_USER_ID),
    requests: [],
    rooms: [],
    messages: [],
    skips: [],
    earned: [],
    coinLedger: [],
    lastQuizReward: null,
    lastMatchReward: null,
    owned: STARTER_ITEMS.map((itemId) => ({
      userId: CURRENT_USER_ID,
      itemId,
      time: new Date().toISOString(),
    })),
    activeWardrobeTagId: null,
    equipped: base.equipped.filter((e) => e.userId !== CURRENT_USER_ID),
  };
}

function buildStateForAccount(userId, email) {
  if (userId === DEMO_USER_ID || normalizeEmail(email) === DEMO_EMAIL) {
    const demoState = buildInitialState();
    return {
      ...demoState,
      users: demoState.users.map((u) =>
        u.id === CURRENT_USER_ID ? { ...u, email: DEMO_EMAIL } : u,
      ),
    };
  }
  return buildEmptyAccountState(email || '');
}

// ==========================================
// 帳號與登入狀態（僅供前端展示，之後改用 Supabase Auth）
// ==========================================

function loadAccounts() {
  const defaultList = [
    { userId: DEMO_USER_ID, email: DEMO_EMAIL, password: DEMO_PASSWORD },
  ];
  if (typeof window === 'undefined') return defaultList;
  try {
    const raw = window.localStorage.getItem(ACCOUNTS_STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(defaultList));
      return defaultList;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      const hasDemo = parsed.some((a) => normalizeEmail(a.email) === DEMO_EMAIL);
      const list = hasDemo ? parsed : [...defaultList, ...parsed];
      if (!hasDemo) {
        window.localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(list));
      }
      return list;
    }
  } catch {
    // ignore storage errors
  }
  return defaultList;
}

function saveAccounts(list) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // ignore storage errors
  }
}

export function getSessionSync() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed.userId === 'string' &&
      parsed.userId.trim() &&
      isValidEmail(parsed.email)
    ) {
      return { userId: parsed.userId, email: normalizeEmail(parsed.email) };
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

function saveSession(session) {
  if (typeof window === 'undefined') return;
  try {
    if (session && session.userId && session.email) {
      window.localStorage.setItem(
        SESSION_STORAGE_KEY,
        JSON.stringify({ userId: session.userId, email: normalizeEmail(session.email) }),
      );
    } else {
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

function loadStateForAccount(session) {
  if (!session?.userId) return buildEmptyAccountState('');
  if (typeof window === 'undefined') return buildStateForAccount(session.userId, session.email);
  const key = getAccountStorageKey(session.userId);
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      const initial = buildStateForAccount(session.userId, session.email);
      window.localStorage.setItem(key, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.users) && Array.isArray(parsed.quizzes)) {
      if (!Array.isArray(parsed.coinLedger)) {
        const fallback = buildStateForAccount(session.userId, session.email);
        parsed.coinLedger = fallback.coinLedger;
      }
      return parsed;
    }
  } catch {
    // fallback to initial
  }
  return buildStateForAccount(session.userId, session.email);
}

let currentSession = getSessionSync();
let state = loadStateForAccount(currentSession);
const listeners = new Set();

function persist() {
  if (typeof window === 'undefined' || !currentSession?.userId) return;
  try {
    window.localStorage.setItem(
      getAccountStorageKey(currentSession.userId),
      JSON.stringify(state),
    );
  } catch {
    // ignore quota errors
  }
}

function notify() {
  listeners.forEach((listener) => {
    try {
      listener();
    } catch {
      // keep notifying other listeners
    }
  });
}

export function getCurrentSession() {
  return currentSession;
}

export function getCurrentAccount() {
  return currentSession?.email || null;
}

export function isCurrentProfileComplete() {
  const me = state.users.find((u) => u.id === CURRENT_USER_ID);
  return Boolean(me && me.name && me.name.trim() && me.birthDate);
}

export function registerAccountInMock({ email, password }) {
  const normalized = normalizeEmail(email);
  const accounts = loadAccounts();
  if (accounts.some((a) => normalizeEmail(a.email) === normalized)) {
    throw new Error('這個 Email 已經註冊過了，請直接登入');
  }
  const userId = generateUuid();
  // 密碼僅存在 localStorage 假後端供展示，之後改用 Supabase Auth
  saveAccounts([...accounts, { userId, email: normalized, password }]);
  currentSession = { userId, email: normalized };
  saveSession(currentSession);
  state = buildEmptyAccountState(normalized);
  persist();
  notify();
  return { userId, email: normalized, isNew: true };
}

export function loginAccountInMock({ email, password }) {
  const normalized = normalizeEmail(email);
  const accounts = loadAccounts();
  const found = accounts.find((a) => normalizeEmail(a.email) === normalized);
  // 模仿 Supabase Auth：不區分帳號不存在或密碼錯誤
  if (!found || found.password !== password) {
    throw new Error('Email 或密碼不正確');
  }
  currentSession = { userId: found.userId, email: found.email };
  saveSession(currentSession);
  state = loadStateForAccount(currentSession);
  persist();
  notify();
  return {
    userId: found.userId,
    email: found.email,
    isNew: false,
    profileComplete: isCurrentProfileComplete(),
  };
}

/**
 * 讓假後端切換到指定帳號（真正的登入改由 Supabase Auth 處理後使用）
 * 傳入 null 代表登出
 */
export function switchMockAccount(account) {
  currentAccount = account || null;
  saveSession(currentAccount);
  state = currentAccount ? loadStateForAccount(currentAccount) : buildEmptyAccountState('');
  persist();
  notify();
}

export function logoutAccountInMock() {
  currentSession = null;
  saveSession(null);
  state = buildEmptyAccountState('');
  notify();
}

export function getState() {
  return state;
}

/**
 * 取得指定使用者的代表角色（tag、personaId、穿搭 outfit）
 * 若使用者尚未設定 primaryPersonaTagId：
 * - 對 me 回傳 null（未做測驗時絕不用預設角色）
 * - 對其他使用者回退至其第一筆 quizResults
 */
export function getUserPrimaryPersona(targetState, userId) {
  const s = targetState || state;
  const user = s.users.find((u) => u.id === userId);
  let tagId = user?.primaryPersonaTagId || null;

  if (!tagId && userId !== CURRENT_USER_ID) {
    const firstRes = s.quizResults.find((r) => r.userId === userId);
    tagId = firstRes?.personaTagId || null;
  }

  if (!tagId) {
    return {
      personaTagId: null,
      tag: null,
      personaId: null,
      personaName: null,
      outfit: {},
    };
  }

  const tag = s.personaTags.find((t) => t.id === tagId) || null;
  const outfit = {};
  for (const eq of s.equipped) {
    if (eq.userId === userId && eq.personaTagId === tagId) {
      outfit[eq.slot] = eq.itemId;
    }
  }

  return {
    personaTagId: tag?.id || null,
    tag,
    personaId: tag?.personaId || null,
    personaName: tag?.name || null,
    outfit,
  };
}

export function mutateState(updater) {
  const next = updater(state);
  if (next && next !== state) {
    state = next;
  }
  persist();
  notify();
  return state;
}

export function subscribe(listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function resetMock() {
  if (!currentSession?.userId) return state;
  if (currentSession.userId === DEMO_USER_ID) {
    state = buildStateForAccount(DEMO_USER_ID, DEMO_EMAIL);
  } else {
    // 非 demo 帳號重設時保留個人資料（暱稱、性別、生日、地區、自我介紹、頭像），
    // 只清空測驗結果、邀請、好友、聊天、略過紀錄、成就、金幣、穿戴並還原起始配件
    const prevMe = state.users.find((u) => u.id === CURRENT_USER_ID);
    const fresh = buildEmptyAccountState(currentSession.email);
    state = {
      ...fresh,
      users: fresh.users.map((u) =>
        u.id === CURRENT_USER_ID && prevMe
          ? {
              ...u,
              name: prevMe.name || '',
              gender: prevMe.gender || 'unspecified',
              birthDate: prevMe.birthDate || '',
              city: prevMe.city || '',
              bio: prevMe.bio || '',
              photoUrl: prevMe.photoUrl ?? null,
              coins: 0,
              primaryPersonaTagId: null,
            }
          : u,
      ),
    };
  }
  persist();
  notify();
  return state;
}

function sumLedgerForUser(ledger, userId) {
  return (ledger || [])
    .filter((e) => e.userId === userId)
    .reduce((sum, e) => sum + Number(e.amount || 0), 0);
}

/**
 * 統一發放／扣除泡泡幣並寫入 coinLedger（sourceKey 唯一防重複發放）
 * users.coins 永遠等於該帳號 coinLedger 的總和
 * @param {string} userId
 * @param {number} amount - 正數為獲得，負數為扣除
 * @param {string} reason - 顯示用原因
 * @param {string} [sourceKey] - 唯一鍵，已存在則不重複發放
 * @returns {{ granted: boolean, amount: number, reason?: string, entry?: object }}
 */
export function grantCoins(userId, amount, reason, sourceKey) {
  const currentLedger = Array.isArray(state.coinLedger) ? state.coinLedger : [];
  if (
    sourceKey &&
    currentLedger.some((e) => e.userId === userId && e.sourceKey === sourceKey)
  ) {
    return { granted: false, amount: 0 };
  }

  const entry = {
    id: `coin-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    userId,
    amount,
    reason,
    sourceKey: sourceKey || null,
    time: new Date().toISOString(),
  };

  mutateState((s) => {
    const nextLedger = [...(Array.isArray(s.coinLedger) ? s.coinLedger : []), entry];
    const nextCoins = sumLedgerForUser(nextLedger, userId);
    return {
      ...s,
      coinLedger: nextLedger,
      users: s.users.map((u) => (u.id === userId ? { ...u, coins: nextCoins } : u)),
    };
  });

  return { granted: true, amount, reason, entry };
}

/** 檢查並發放成就（同一成就不重複領，透過 grantCoins 寫入 coinLedger） */
export function grantAchievementIfEligible(achievementId) {
  const already = state.earned.some(
    (e) => e.userId === CURRENT_USER_ID && e.achievementId === achievementId,
  );
  if (already) return { granted: false, amount: 0 };

  const ach = state.achievements.find((a) => a.id === achievementId);
  if (!ach) return { granted: false, amount: 0 };

  mutateState((s) => ({
    ...s,
    earned: [
      ...s.earned,
      { userId: CURRENT_USER_ID, achievementId, time: new Date().toISOString() },
    ],
  }));

  const coinRes = grantCoins(
    CURRENT_USER_ID,
    ach.rewardCoins,
    `達成成就：${ach.name}`,
    `achievement:${ach.id}`,
  );
  return {
    granted: coinRes.granted,
    amount: coinRes.amount,
    reason: `達成成就：${ach.name}`,
    achievement: ach,
  };
}

// ==========================================
// 開發用模擬面板（DevMockPanel）輔助動作
// ==========================================

export function devAddCoins(amount = 500) {
  return grantCoins(
    CURRENT_USER_ID,
    amount,
    `模擬面板加幣`,
    `dev:add-coins:${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
  );
}

export function devToggleNoQuiz() {
  const myResults = state.quizResults.filter((r) => r.userId === CURRENT_USER_ID);
  if (myResults.length > 0) {
    mutateState((s) => ({
      ...s,
      activeWardrobeTagId: null,
      users: s.users.map((u) =>
        u.id === CURRENT_USER_ID ? { ...u, primaryPersonaTagId: null } : u,
      ),
      quizResults: s.quizResults.filter((r) => r.userId !== CURRENT_USER_ID),
      earned: s.earned.filter(
        (e) => !(e.userId === CURRENT_USER_ID && e.achievementId === 'ach-first-quiz'),
      ),
    }));
    return true; // now in noQuiz
  }
  const initial = buildInitialState();
  const initialMeResults = initial.quizResults.filter((r) => r.userId === CURRENT_USER_ID);
  mutateState((s) => ({
    ...s,
    users: s.users.map((u) =>
      u.id === CURRENT_USER_ID
        ? { ...u, primaryPersonaTagId: initialMeResults[0]?.personaTagId || 'tag-growth' }
        : u,
    ),
    quizResults: [...s.quizResults, ...initialMeResults],
  }));
  return false; // restored
}

export function devSimulateIncomingInvite() {
  const involvedIds = new Set(
    state.requests
      .filter((r) => r.senderId === CURRENT_USER_ID || r.receiverId === CURRENT_USER_ID)
      .map((r) => (r.senderId === CURRENT_USER_ID ? r.receiverId : r.senderId)),
  );
  const candidates = state.users.filter(
    (u) => u.id !== CURRENT_USER_ID && !involvedIds.has(u.id),
  );
  const pool = candidates.length > 0 ? candidates : state.users.filter((u) => u.id !== CURRENT_USER_ID);
  const sender = pool[Math.floor(Math.random() * pool.length)];
  if (!sender) return null;

  const req = {
    id: `req-sim-${Date.now()}`,
    senderId: sender.id,
    receiverId: CURRENT_USER_ID,
    tagId: 'tag-growth',
    message: `嗨！我是${sender.name}，看到你的特質標籤很有共鳴，想跟你打聲招呼～`,
    status: 'pending',
    requestTime: new Date().toISOString(),
    endTime: null,
  };
  mutateState((s) => ({
    ...s,
    requests: [req, ...s.requests],
  }));
  return { req, sender };
}

export function devSimulateResolveSentInvite(requestId, decision) {
  const target = state.requests.find(
    (r) => r.id === requestId && r.senderId === CURRENT_USER_ID && r.status === 'pending',
  );
  if (!target) return null;

  const now = new Date().toISOString();
  let createdRoom = null;

  mutateState((s) => {
    const nextRequests = s.requests.map((r) =>
      r.id === requestId ? { ...r, status: decision, endTime: now } : r,
    );
    let nextRooms = s.rooms;
    let nextMessages = s.messages;

    if (decision === 'accepted') {
      const existingRoom = s.rooms.find((rm) => rm.requestId === requestId);
      if (!existingRoom) {
        createdRoom = {
          id: `room-${target.receiverId}-${Date.now()}`,
          requestId,
          createdTime: now,
        };
        nextRooms = [createdRoom, ...s.rooms];
        nextMessages = [
          ...s.messages,
          {
            id: `msg-init-${Date.now()}`,
            roomId: createdRoom.id,
            userId: CURRENT_USER_ID,
            text: target.message,
            sendTime: now,
          },
        ];
      }
    }

    return {
      ...s,
      requests: nextRequests,
      rooms: nextRooms,
      messages: nextMessages,
    };
  });

  const coinsEarned = [];
  const receiver = state.users.find((u) => u.id === target.receiverId);
  const partnerName = receiver?.name || target.receiverId;

  if (decision === 'accepted') {
    const matchCoin = grantCoins(
      CURRENT_USER_ID,
      50,
      `和 ${partnerName} 配對成功`,
      `match:${target.receiverId}`,
    );
    if (matchCoin.granted) {
      coinsEarned.push({ amount: matchCoin.amount, reason: matchCoin.reason, type: 'match' });
    }
    const achCoin = grantAchievementIfEligible('ach-first-match');
    if (achCoin.granted) {
      coinsEarned.push({ amount: achCoin.amount, reason: achCoin.reason, type: 'achievement' });
    }
    mutateState((s) => ({
      ...s,
      lastMatchReward: {
        requestId,
        coinsEarned,
        time: now,
      },
    }));
  }
  return { request: target, room: createdRoom, partnerName, coinsEarned };
}

export function devSimulateIncomingMessage(roomId, text) {
  const room = state.rooms.find((rm) => rm.id === roomId);
  if (!room) return null;
  const req = state.requests.find((r) => r.id === room.requestId);
  if (!req) return null;
  const partnerId = req.senderId === CURRENT_USER_ID ? req.receiverId : req.senderId;

  const msg = {
    id: `msg-sim-${Date.now()}`,
    roomId,
    userId: partnerId,
    text: text || '剛剛路過一間超可愛的小店，想到你！',
    sendTime: new Date().toISOString(),
  };

  mutateState((s) => ({
    ...s,
    messages: [...s.messages, msg],
  }));
  return msg;
}
