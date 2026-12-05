import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button, PersonaCanvas, SafeAreaLayout, getPersonaById } from '../design-system';
import { VALUE_QUIZZES } from './QuizOverviewPage';

const SURROUNDING_PERSONAS = [
  { id: 'crescent-moon', size: 112, left: -12, top: -18, rotate: -14 },
  { id: 'arrow', size: 112, left: 116, top: -22, rotate: -6 },
  { id: 'capybara', size: 132, left: 256, top: -24, rotate: 0 },
  { id: 'heart', size: 96, left: -14, top: 146, rotate: 0 },
  { id: 'peach', size: 124, left: 326, top: 126, rotate: 0 },
  { id: 'bluebird', size: 92, left: -10, top: 586, rotate: 0 },
  { id: 'bear', size: 130, left: 100, top: 580, rotate: -10 },
  { id: 'sun', size: 134, left: 266, top: 572, rotate: 6 },
  { id: 'crab', size: 112, left: 4, top: 716, rotate: 0 },
  { id: 'cube', size: 136, left: 148, top: 736, rotate: -6 },
  { id: 'cheese-wedge', size: 118, left: 300, top: 746, rotate: 0 },
];

/**
 * 07-1 測驗完成・解鎖角色 (Figma node 117:2626)
 */
export function QuizUnlockPage() {
  const navigate = useNavigate();
  const { quizId = 'intimacy' } = useParams();
  const quiz = VALUE_QUIZZES.find((q) => q.id === quizId) || VALUE_QUIZZES[0];
  const persona = getPersonaById(quiz.resultPersonaId || 'green-apple');

  return (
    <SafeAreaLayout
      padded={false}
      className="bg-[#ecfccb]"
      contentClassName="pt-0 bg-gradient-to-b from-[#dcfce7] via-[#eefce1] to-[#fef9c3]"
    >
      <div className="relative flex-1 flex flex-col items-center justify-center px-6 overflow-hidden min-h-[844px]">
        {/* Surrounding Personas */}
        <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
          {SURROUNDING_PERSONAS.map((item) => (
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
        </div>

        {/* Center White Soft Spotlight */}
        <div
          aria-hidden="true"
          className="absolute left-1/2 top-[44%] -translate-x-1/2 -translate-y-1/2 w-[280px] h-[360px] rounded-full bg-white/85 blur-3xl pointer-events-none"
        />

        {/* Center Unlocked Persona */}
        <div className="relative z-10 flex flex-col items-center text-center mt-12">
          <span className="inline-flex items-center h-[32px] px-4 rounded-pill bg-white text-teal text-sub font-bold shadow-card">
            新角色解鎖！
          </span>

          <div className="mt-8">
            <PersonaCanvas personaId={persona.id} size={172} showDefaultOutfit={false} />
          </div>

          <h1 className="mt-6 font-display text-[36px] leading-tight text-ink">{persona.name}</h1>
          <p className="mt-2 text-body text-muted">
            {quiz.resultShortTag || `${persona.shapeName} · 遇見更完整的自己`}
          </p>
        </div>

        {/* Bottom Actions */}
        <div className="relative z-20 w-full mt-24 flex flex-col items-center gap-4">
          <Button
            variant="cta"
            fullWidth
            onClick={() => navigate(`/quiz/${quiz.id}/result`)}
          >
            看看我的分析
          </Button>
          <button
            type="button"
            onClick={() => navigate('/wardrobe')}
            className="text-body font-bold text-primary hover:underline cursor-pointer py-1"
          >
            先帶它去更衣室 →
          </button>
        </div>
      </div>
    </SafeAreaLayout>
  );
}

export default QuizUnlockPage;
