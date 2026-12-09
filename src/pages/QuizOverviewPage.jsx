import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FloatingDock,
  Icon,
  PersonaCanvas,
  SafeAreaLayout,
  getPersonaById,
} from '../design-system';

export const VALUE_QUIZZES = [
  {
    id: 'intimacy',
    index: 1,
    code: 'QUIZ 01',
    title: '親密關係與承諾價值',
    shortTitle: '親密關係與承諾',
    subtitle: '你理想中的親密，會是什麼模樣？',
    questionsCount: 14,
    duration: '約 3 分鐘',
    personaId: 'cookie',
    pairPersonas: ['cookie', 'ladybug'],
    fourPersonas: ['cookie', 'ladybug', 'star', 'green-apple'],
    tileBg: 'bg-rose/70',
    accentColor: '#9d174d',
    cardGradient: 'linear-gradient(161deg, #fce7f3 13.4%, #f9a8d4 86.6%)',
    fadeRgb: '252, 231, 243',
    completed: true,
    resultPersonaId: 'green-apple',
    resultTagline: '像疊疊石，一層一層一起長高',
    resultShortTag: '疊疊石 · 一層一層，一起長高',
  },
  {
    id: 'equality',
    index: 2,
    code: 'QUIZ 02',
    title: '平等與性別角色價值',
    shortTitle: '平等與性別角色',
    subtitle: '在關係裡，找到彼此舒服的位置。',
    questionsCount: 14,
    duration: '約 3 分鐘',
    personaId: 'octopus',
    pairPersonas: ['octopus', 'cheese-wedge'],
    fourPersonas: ['octopus', 'cheese-wedge', 'bear', 'arrow'],
    tileBg: 'bg-blue/70',
    accentColor: '#075985',
    cardGradient: 'linear-gradient(161deg, #e0f2fe 13.4%, #7dd3fc 86.6%)',
    fadeRgb: '224, 242, 254',
    completed: false,
    resultPersonaId: 'octopus',
    resultTagline: '像方方，穩穩承接彼此的平等',
    resultShortTag: '方方 · 穩穩承接彼此的平等',
  },
  {
    id: 'finance',
    index: 3,
    code: 'QUIZ 03',
    title: '金錢與經濟價值',
    shortTitle: '金錢與經濟',
    subtitle: '從金錢選擇，看見你的安心感。',
    questionsCount: 14,
    duration: '約 3 分鐘',
    personaId: 'peach',
    pairPersonas: ['squirrel', 'peach'],
    fourPersonas: ['squirrel', 'peach', 'cube', 'sun'],
    tileBg: 'bg-peach/70',
    accentColor: '#9a3412',
    cardGradient: 'linear-gradient(161deg, #ffedd5 13.4%, #fdba74 86.6%)',
    fadeRgb: '255, 237, 213',
    completed: false,
    resultPersonaId: 'peach',
    resultTagline: '像花瓣，溫柔地彼此分享與互助',
    resultShortTag: '花瓣 · 溫柔地彼此分享與互助',
  },
  {
    id: 'family',
    index: 4,
    code: 'QUIZ 04',
    title: '家庭與未來生涯價值',
    shortTitle: '家庭與未來生涯',
    subtitle: '關於家、未來與想一起走的路。',
    questionsCount: 14,
    duration: '約 3 分鐘',
    personaId: 'capybara',
    pairPersonas: ['capybara', 'rocket'],
    fourPersonas: ['capybara', 'rocket', 'avocado', 'crab'],
    tileBg: 'bg-mint/70',
    accentColor: '#166534',
    cardGradient: 'linear-gradient(161deg, #dcfce7 13.4%, #86efac 86.6%)',
    fadeRgb: '220, 252, 231',
    completed: false,
    resultPersonaId: 'capybara',
    resultTagline: '像串串，把溫暖的連結串在一起',
    resultShortTag: '串串 · 把溫暖的連結串在一起',
  },
  {
    id: 'autonomy',
    index: 5,
    code: 'QUIZ 05',
    title: '自主、個人自由與成長價值',
    shortTitle: '自主與成長',
    subtitle: '靠近彼此，也保留自己的光。',
    questionsCount: 14,
    duration: '約 3 分鐘',
    personaId: 'crescent-moon',
    pairPersonas: ['bluebird', 'heart'],
    fourPersonas: ['bluebird', 'heart', 'crescent-moon', 'fox'],
    tileBg: 'bg-lavender/80',
    accentColor: '#5b21b6',
    cardGradient: 'linear-gradient(161deg, #ede9fe 13.4%, #c4b5fd 86.6%)',
    fadeRgb: '237, 233, 254',
    completed: false,
    resultPersonaId: 'crescent-moon',
    resultTagline: '像扇貝，溫柔守護彼此的舒適界線',
    resultShortTag: '扇貝 · 溫柔守護彼此的舒適界線',
  },
];

const DOCK_ROUTES = {
  quiz: '/quiz',
  chat: '/chat',
  explore: '/explore',
  wardrobe: '/wardrobe',
  profile: '/profile',
};

const CARD_PERSONA_SLOTS = [
  { size: 170, right: -10, top: 34, rotate: -8 },
  { size: 132, right: -24, top: -38, rotate: 10 },
  { size: 124, right: 20, top: 120, rotate: 6 },
  { size: 146, right: -46, top: 86, rotate: -4 },
];

/**
 * 06 心理測驗總覽・大圖卡 (Figma node 153:4350)
 */
export function QuizOverviewPage({ quizzes = VALUE_QUIZZES, unlockedCount = 5 }) {
  const navigate = useNavigate();

  const totalQuizzes = quizzes.length || 5;
  const completedCount = quizzes.filter((q) => q.completed).length;
  const progressPercent = Math.round((completedCount / totalQuizzes) * 100);

  return (
    <SafeAreaLayout
      contentClassName="pt-4 sm:safe-area-top gap-4"
      footer={
        <FloatingDock
          activeTab="quiz"
          onSelect={(tabId) => navigate(DOCK_ROUTES[tabId] || '/explore')}
        />
      }
    >
      {/* Header + Encyclopedia Pill + Progress Bar */}
      <header className="flex flex-col gap-3">
        <h1 className="font-display text-[27px] leading-[33.75px] text-ink">
          一點一點，認識自己。
        </h1>

        <div className="flex items-center justify-between gap-2">
          <p className="text-[15px] font-normal text-muted tabular-nums">
            {totalQuizzes} 大價值觀 · 已完成 {completedCount} / {totalQuizzes}
          </p>

          <button
            type="button"
            onClick={() => navigate('/personas')}
            className="inline-flex items-center gap-1.5 h-[34px] pl-1 pr-3.5 rounded-pill bg-[#1e1a63] text-white text-[13px] font-bold whitespace-nowrap shrink-0 hover:opacity-95 active:scale-[0.98] transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <PersonaCanvas personaId="peach" size={30} showDefaultOutfit={false} />
            <span className="tabular-nums">角色圖鑑 {unlockedCount}/20</span>
          </button>
        </div>

        {/* Completion Progress Bar */}
        <div
          role="progressbar"
          aria-valuenow={progressPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`已完成 ${completedCount} / ${totalQuizzes} 份價值觀測驗`}
          className="h-[8px] w-full rounded-[4px] bg-line overflow-hidden"
        >
          <div
            className="h-full rounded-[4px] bg-primary transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </header>

      {/* 5 Large Illustrated Quiz Cards */}
      <div className="flex flex-col gap-3.5 pb-4">
        {quizzes.map((quiz, idx) => {
          const code = quiz.code || `QUIZ 0${quiz.index || idx + 1}`;
          const displayTitle = quiz.shortTitle || quiz.title;
          const cardPersonas = quiz.fourPersonas || [
            quiz.personaId,
            quiz.personaId,
            quiz.personaId,
            quiz.personaId,
          ];
          const resultPersona = quiz.resultPersonaId
            ? getPersonaById(quiz.resultPersonaId)
            : null;
          const fadeRgb = quiz.fadeRgb || '238, 242, 255';

          return (
            <button
              key={quiz.id}
              type="button"
              onClick={() =>
                navigate(quiz.completed ? `/quiz/${quiz.id}/result` : `/quiz/${quiz.id}/start`)
              }
              style={{ backgroundImage: quiz.cardGradient }}
              className="relative w-full min-h-[212px] rounded-[28px] overflow-hidden p-5 text-left flex flex-col justify-between transition-transform duration-150 hover:scale-[1.01] active:scale-[0.99] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              {/* Right 4-Persona Collage */}
              <div
                aria-hidden="true"
                className="absolute inset-0 overflow-hidden pointer-events-none"
              >
                {CARD_PERSONA_SLOTS.map((slot, slotIdx) => (
                  <div
                    key={`${quiz.id}-slot-${slotIdx}`}
                    className="absolute"
                    style={{
                      right: `${slot.right}px`,
                      top: `${slot.top}px`,
                      transform: `rotate(${slot.rotate}deg)`,
                    }}
                  >
                    <PersonaCanvas
                      personaId={cardPersonas[slotIdx] || quiz.personaId}
                      size={slot.size}
                      showDefaultOutfit={false}
                    />
                  </div>
                ))}
              </div>

              {/* Left Soft Gradient Scrim for Text Readability */}
              <div
                aria-hidden="true"
                className="absolute inset-y-0 left-0 w-[68%] pointer-events-none"
                style={{
                  backgroundImage: `linear-gradient(90deg, rgba(${fadeRgb}, 1) 0%, rgba(${fadeRgb}, 0.9) 55%, rgba(${fadeRgb}, 0) 100%)`,
                }}
              />

              {/* Left Content Stack */}
              <div className="relative z-10 flex flex-col items-start">
                <span
                  className="text-[12px] font-black tracking-[1.44px] leading-none"
                  style={{ color: quiz.accentColor || '#4f46e5' }}
                >
                  {code}
                </span>

                <h2 className="mt-2 font-display text-[26px] leading-[1.2] text-ink">
                  {displayTitle}
                </h2>

                <p className="mt-2 text-[14px] leading-[21px] text-ink max-w-[186px]">
                  {quiz.subtitle}
                </p>

                <p
                  className="mt-2.5 text-[12px] font-bold leading-none tabular-nums"
                  style={{ color: quiz.accentColor || '#4f46e5' }}
                >
                  {quiz.questionsCount} 題 · {quiz.duration} · {cardPersonas.length} 種角色
                </p>
              </div>

              {/* Bottom CTA Pill */}
              <div className="relative z-10 mt-4">
                {quiz.completed ? (
                  <span className="inline-flex items-center gap-2 h-[34px] pl-1.5 pr-4 rounded-pill bg-white text-[13px] font-bold text-ink shadow-xs">
                    <span className="size-[24px] rounded-full bg-teal text-white inline-flex items-center justify-center shrink-0">
                      <Icon name="check" size={13} />
                    </span>
                    <span>{resultPersona?.name || '已完成'} · 看報告 →</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center justify-center h-[34px] px-4 rounded-pill bg-ink text-white text-[13px] font-bold">
                    開始測驗 →
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </SafeAreaLayout>
  );
}

export default QuizOverviewPage;
