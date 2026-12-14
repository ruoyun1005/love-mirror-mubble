import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Button,
  Card,
  FloatingDock,
  Heading,
  Icon,
  PersonaCanvas,
  SafeAreaLayout,
  Text,
  getPersonaById,
} from '../design-system';
import { useQuizzes } from '../hooks/useQuizzes';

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
 * 透過 useQuizzes() 從 quizApi 讀取測驗清單與完成狀態。
 */
export function QuizOverviewPage({ quizzes: quizzesProp, unlockedCount: unlockedCountProp }) {
  const navigate = useNavigate();
  const { status, quizzes: apiQuizzes, unlockedCount: apiUnlockedCount, error, reload } =
    useQuizzes();

  const hasOverride = Array.isArray(quizzesProp);
  const resolvedStatus = hasOverride ? 'ready' : status;
  const quizzes = hasOverride ? quizzesProp : apiQuizzes;
  const unlockedCount =
    typeof unlockedCountProp === 'number' ? unlockedCountProp : apiUnlockedCount;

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

      {/* Loading */}
      {resolvedStatus === 'loading' && (
        <div className="flex flex-col gap-3.5 pb-4 animate-pulse">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-[212px] w-full rounded-[28px] bg-white shadow-card p-5 flex flex-col justify-between">
              <div className="flex flex-col gap-2.5">
                <div className="h-[14px] w-16 rounded bg-line/70" />
                <div className="h-[28px] w-40 rounded bg-line/80" />
                <div className="h-[16px] w-44 rounded bg-line/60" />
              </div>
              <div className="h-[34px] w-28 rounded-pill bg-line/70" />
            </div>
          ))}
        </div>
      )}

      {/* Error */}
      {resolvedStatus === 'error' && (
        <Card className="py-10 flex flex-col items-center text-center gap-3 rounded-[24px]">
          <PersonaCanvas personaId="star" size={84} showDefaultOutfit={false} />
          <Heading level="h3">暫時無法載入測驗清單</Heading>
          <Text variant="sub">{error || '請稍後再試'}</Text>
          <Button variant="primary" size="sm" onClick={() => reload()}>
            重新整理
          </Button>
        </Card>
      )}

      {/* Ready: Empty */}
      {resolvedStatus === 'ready' && quizzes.length === 0 && (
        <Card className="py-10 flex flex-col items-center text-center gap-2 rounded-[24px]">
          <PersonaCanvas personaId="star" size={84} showDefaultOutfit={false} />
          <Heading level="h3">目前沒有可用的心理測驗</Heading>
          <Text variant="sub">請稍後再回來看看。</Text>
        </Card>
      )}

      {/* 5 Large Illustrated Quiz Cards */}
      {resolvedStatus === 'ready' && quizzes.length > 0 && (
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
                      <span>{quiz.resultPersonaName || resultPersona?.name || '已完成'} · 看報告 →</span>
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
      )}
    </SafeAreaLayout>
  );
}

export default QuizOverviewPage;
