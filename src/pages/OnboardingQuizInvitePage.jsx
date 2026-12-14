import React from 'react';
import { useNavigate } from 'react-router-dom';
import { PersonaCanvas, SafeAreaLayout, heroBubblesSvg } from '../design-system';
import { useQuizzes } from '../hooks/useQuizzes';

const KV_PERSONAS = [
  { id: 'fox', size: 180, left: -79, top: -61, rotate: -15 },
  { id: 'crescent-moon', size: 176, left: 295, top: -46, rotate: 12 },
  { id: 'rocket', size: 236, left: 203, top: 192, rotate: -6 },
  { id: 'star', size: 270, left: -46, top: 217, rotate: 0 },
  { id: 'capybara', size: 250, left: 239, top: 296, rotate: 8 },
  { id: 'arrow', size: 236, left: -62, top: 318, rotate: -12 },
  { id: 'squirrel', size: 180, left: 319, top: 350, rotate: 8 },
  { id: 'octopus', size: 246, left: 82, top: 327, rotate: -5 },
  { id: 'heart', size: 256, left: 200, top: 389, rotate: 10 },
  { id: 'peach', size: 280, left: -76, top: 464, rotate: 0 },
  { id: 'bluebird', size: 160, left: 324, top: 511, rotate: 0 },
  { id: 'bear', size: 238, left: 106, top: 464, rotate: 4 },
  { id: 'sun', size: 226, left: 240, top: 494, rotate: -10 },
  { id: 'cube', size: 248, left: -34, top: 597, rotate: 6 },
  { id: 'cheese-wedge', size: 246, left: 264, top: 595, rotate: -8 },
  { id: 'avocado', size: 266, left: 112, top: 602, rotate: 0 },
  { id: 'cookie', size: 210, left: -84, top: 718, rotate: 0 },
  { id: 'ladybug', size: 226, left: 36, top: 702, rotate: 0 },
  { id: 'green-apple', size: 220, left: 176, top: 707, rotate: 0 },
  { id: 'crab', size: 210, left: 318, top: 675, rotate: 10 },
];

/**
 * 02-1 測驗邀請（註冊後，可略過）(Figma node 175:4953)
 */
export function OnboardingQuizInvitePage() {
  const navigate = useNavigate();
  const { quizzes } = useQuizzes();
  const firstQuiz = quizzes.find((q) => !q.completed) || quizzes[0] || null;
  const startQuizPath = firstQuiz ? `/quiz/${firstQuiz.id}/start` : '/quiz/intimacy/start';

  return (
    <SafeAreaLayout padded={false} contentClassName="pt-0">
      <div className="relative w-full min-h-[100dvh] sm:min-h-[874px] bg-[#1e1a63] bg-hero-gradient overflow-hidden flex flex-col justify-between">
        {/* Full-bleed 20-Persona KV Collage */}
        <div
          aria-hidden="true"
          className="absolute inset-0 mx-auto w-full max-w-[402px] pointer-events-none"
        >
          {KV_PERSONAS.map((item) => (
            <div
              key={item.id}
              className="absolute"
              style={{
                left: `${item.left}px`,
                top: `${item.top}px`,
                transform: item.rotate ? `rotate(${item.rotate}deg)` : undefined,
              }}
            >
              <PersonaCanvas personaId={item.id} size={item.size} showDefaultOutfit={false} />
            </div>
          ))}

          {/* Floating Bubbles Overlay */}
          <img
            src={heroBubblesSvg}
            alt=""
            className="absolute inset-x-[20px] top-[240px] w-[362px] h-auto opacity-90"
          />
        </div>

        {/* Top Step Indicator (2 / 2) + Hero Headline */}
        <header className="relative z-20 pt-5 px-6 flex flex-col items-center text-center">
          <div className="w-full flex items-center justify-end">
            <span
              aria-label="建立個人檔案進度 2 / 2"
              className="inline-flex items-center h-[26px] px-3 rounded-pill bg-white/15 text-[#e0e7ff] text-caption font-bold tabular-nums backdrop-blur-xs"
            >
              2 / 2
            </span>
          </div>

          <p className="mt-2 font-bold text-[11px] tracking-[1.76px] text-[#c7d2fe] uppercase">
            LOVE MIRROR BUBBLE ・ 戀愛魔鏡泡泡
          </p>

          <h1 className="mt-2 font-display text-[46px] leading-[1.16] text-white text-center">
            你的愛是
            <br />
            什麼形狀？
          </h1>

          <p className="mt-3 text-[15px] font-medium text-[#e0e7ff]">
            20 種戀愛人格，照出你的樣子
          </p>
        </header>

        {/* Bottom Gradient Panel with Copy & Actions */}
        <div
          className="relative z-20 w-full px-8 pt-28 pb-9 flex flex-col items-center text-center"
          style={{
            backgroundImage:
              'linear-gradient(180deg, rgba(30, 26, 99, 0) 0%, rgba(30, 26, 99, 0.82) 38%, #1e1a63 72%)',
          }}
        >
          <p className="text-[13px] font-medium text-[#e0e7ff]">
            完成任一份測驗，我們才會為你推薦同頻的人
          </p>

          {firstQuiz && (
            <p className="mt-1 text-[12px] text-[#c7d2fe] tabular-nums">
              {firstQuiz.questionsCount} 題 · {firstQuiz.duration}
            </p>
          )}

          <button
            type="button"
            onClick={() => navigate(startQuizPath)}
            className="mt-4 w-full h-[56px] rounded-[28px] bg-white text-[#4f46e5] text-[18px] font-bold tracking-[2.16px] shadow-[0_10px_28px_rgba(17,24,39,0.35),0_4px_0_0_#a5b4fc] inline-flex items-center justify-center gap-2 hover:brightness-95 active:translate-y-[1px] transition cursor-pointer"
          >
            <span>開始測驗</span>
            <span aria-hidden="true" className="tracking-normal">
              →
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/explore')}
            className="mt-6 text-[15px] font-bold text-white hover:underline cursor-pointer"
          >
            先逛逛，之後再測
          </button>

          <p className="mt-2.5 text-[12px] text-[#a5b4fc]">
            隨時可以從「測驗」分頁開始
          </p>
        </div>
      </div>
    </SafeAreaLayout>
  );
}

export default OnboardingQuizInvitePage;
