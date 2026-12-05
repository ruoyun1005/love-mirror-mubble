import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button, Icon, PersonaCanvas, SafeAreaLayout, Text } from '../design-system';
import { VALUE_QUIZZES } from './QuizOverviewPage';

const SAMPLE_QUESTIONS = [
  {
    id: 1,
    prompt: '如果要開始一段認真的戀愛關係，你最希望兩個人先做到什麼？',
    options: [
      { key: 'A', label: '確認彼此都願意，認真經營長久的關係。' },
      { key: 'B', label: '對關係的忠誠與界線，有明確的共識。' },
      { key: 'C', label: '保有自己的節奏，不急著定義關係。' },
      { key: 'D', label: '一起成長，成為比昨天更好的自己。' },
    ],
  },
  {
    id: 2,
    prompt: '當兩個人對週末的安排有不同想法時，你通常會怎麼做？',
    options: [
      { key: 'A', label: '先討論出兩個人都開心的共同行程。' },
      { key: 'B', label: '各自做想做的事，晚上再一起分享日常。' },
      { key: 'C', label: '輪流決定，這次照你的、下次照我的。' },
      { key: 'D', label: '順著當下的心情走，保有彈性最自在。' },
    ],
  },
  {
    id: 3,
    prompt: '面對關係中的意見不合，你最重視哪一種溝通方式？',
    options: [
      { key: 'A', label: '當下坦誠說出感受，不讓情緒隔夜。' },
      { key: 'B', label: '先各自冷靜沉澱，整理好想法再深談。' },
      { key: 'C', label: '一起找尋具體可行的方法解決問題。' },
      { key: 'D', label: '先確認彼此依然在乎對方，再談細節。' },
    ],
  },
];

const TOTAL_DISPLAY_QUESTIONS = 14;

/**
 * 07 心理測驗作答 (Figma node 93:2010)
 * Soft pink gradient canvas with floating persona accents, elevated white question card, and pill CTA.
 */
export function QuizQuestionPage() {
  const navigate = useNavigate();
  const { quizId = 'intimacy' } = useParams();
  const quiz = VALUE_QUIZZES.find((q) => q.id === quizId) || VALUE_QUIZZES[0];
  const accentIds = quiz.fourPersonas || ['cookie', 'ladybug', 'star', 'green-apple'];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({ 0: 'A' });

  const question = SAMPLE_QUESTIONS[currentIndex];
  const selectedKey = answers[currentIndex];
  const isLastSample = currentIndex === SAMPLE_QUESTIONS.length - 1;
  const progressPercent = Math.round(((currentIndex + 1) / TOTAL_DISPLAY_QUESTIONS) * 100);

  const handleSelect = (key) => {
    setAnswers((prev) => ({ ...prev, [currentIndex]: key }));
  };

  const handleBack = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    } else {
      navigate('/quiz');
    }
  };

  const handleNext = () => {
    if (!selectedKey) return;
    if (isLastSample) {
      navigate(`/quiz/${quiz.id}/unlock`, { state: { answers } });
    } else {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  return (
    <SafeAreaLayout
      padded={false}
      className="bg-[#fce7f3]"
      contentClassName="pt-0 bg-gradient-to-b from-[#fce7f3] via-[#fdf2f8] to-[#f9d5e8]"
    >
      <div className="relative flex-1 flex flex-col px-6 pt-12 pb-8 overflow-hidden min-h-[844px]">
        {/* Decorative Corner Personas */}
        <div aria-hidden="true" className="absolute -right-5 top-[72px] -rotate-12 pointer-events-none">
          <PersonaCanvas personaId={accentIds[0]} size={108} showDefaultOutfit={false} />
        </div>
        <div aria-hidden="true" className="absolute -left-6 bottom-6 pointer-events-none">
          <PersonaCanvas personaId={accentIds[2]} size={124} showDefaultOutfit={false} />
        </div>
        <div aria-hidden="true" className="absolute right-2 bottom-4 pointer-events-none">
          <PersonaCanvas personaId={accentIds[1]} size={104} showDefaultOutfit={false} />
        </div>

        {/* Top Bar: Back + Progress + Q Counter */}
        <header className="relative z-10 flex items-center gap-3 w-full">
          <button
            type="button"
            onClick={handleBack}
            aria-label="上一題或返回"
            className="inline-flex items-center justify-center size-[44px] rounded-full bg-white shadow-card text-ink hover:bg-aurora transition-colors cursor-pointer shrink-0"
          >
            <Icon name="back" size={20} />
          </button>

          <div
            role="progressbar"
            aria-valuenow={progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            className="flex-1 h-[6px] rounded-pill bg-white/90 overflow-hidden"
          >
            <div
              className="h-full rounded-pill bg-primary transition-all duration-300"
              style={{ width: `${Math.max(progressPercent, 8)}%` }}
            />
          </div>

          <span className="text-sub font-bold text-ink tabular-nums whitespace-nowrap shrink-0">
            Q{currentIndex + 1} / {TOTAL_DISPLAY_QUESTIONS}
          </span>
        </header>

        {/* Elevated White Question Card */}
        <div className="relative z-10 mt-10 bg-white rounded-[28px] shadow-card-elevated p-6 flex flex-col">
          <p className="text-caption font-bold text-[#9d174d]">
            {quiz.title} · 跟著直覺選擇就好
          </p>

          <h1 className="mt-3 text-[20px] font-bold leading-[1.45] text-ink">
            {question.prompt}
          </h1>

          {/* Options */}
          <div className="mt-5 flex flex-col gap-3" role="radiogroup" aria-label={question.prompt}>
            {question.options.map((opt) => {
              const isSelected = selectedKey === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => handleSelect(opt.key)}
                  className={[
                    'w-full flex items-center gap-3.5 p-3.5 rounded-[18px] text-left transition-all duration-150 cursor-pointer',
                    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
                    isSelected
                      ? 'bg-aurora border-2 border-primary'
                      : 'bg-white border border-line hover:bg-aurora/40',
                  ].join(' ')}
                >
                  <span
                    className={[
                      'size-[30px] rounded-full flex items-center justify-center text-sub font-bold shrink-0 transition-colors',
                      isSelected ? 'bg-primary text-white' : 'bg-[#f3f4f6] text-muted',
                    ].join(' ')}
                  >
                    {isSelected ? <Icon name="check" size={16} /> : opt.key}
                  </span>
                  <span className="text-body text-ink leading-snug">{opt.label}</span>
                </button>
              );
            })}
          </div>

          <Text variant="caption" className="mt-5 text-hint text-center">
            你的回答只用於價值觀分析，不會逐題公開。
          </Text>
        </div>

        {/* Bottom Primary CTA */}
        <div className="relative z-10 mt-8">
          <Button variant="cta" fullWidth disabled={!selectedKey} onClick={handleNext}>
            {isLastSample ? '完成測驗，解鎖角色' : '下一題'}
          </Button>
        </div>
      </div>
    </SafeAreaLayout>
  );
}

export default QuizQuestionPage;
