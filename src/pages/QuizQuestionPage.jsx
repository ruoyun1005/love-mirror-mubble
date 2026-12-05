import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Button,
  Chip,
  Heading,
  Icon,
  SafeAreaLayout,
  Text,
  TopBar,
} from '../design-system';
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
 * 07 心理測驗作答 (Figma node 65:1438)
 */
export function QuizQuestionPage() {
  const navigate = useNavigate();
  const { quizId = 'intimacy' } = useParams();
  const quiz = VALUE_QUIZZES.find((q) => q.id === quizId) || VALUE_QUIZZES[0];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({ 0: 'A' });

  const question = SAMPLE_QUESTIONS[currentIndex];
  const selectedKey = answers[currentIndex];
  const isLastSample = currentIndex === SAMPLE_QUESTIONS.length - 1;
  const progressPercent = Math.round(((currentIndex + 1) / TOTAL_DISPLAY_QUESTIONS) * 100);

  const handleSelect = (key) => {
    setAnswers((prev) => ({ ...prev, [currentIndex]: key }));
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    } else {
      navigate('/quiz');
    }
  };

  const handleNext = () => {
    if (!selectedKey) return;
    if (isLastSample) {
      navigate(`/quiz/${quiz.id}/result`, { state: { answers } });
    } else {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  return (
    <SafeAreaLayout contentClassName="pt-3 sm:safe-area-top pb-8">
      {/* Header */}
      <TopBar
        title={quiz.title}
        leading={
          <button
            type="button"
            onClick={() => navigate('/quiz')}
            aria-label="返回測驗列表"
            className="-ml-1.5 inline-flex items-center justify-center size-8 rounded-pill text-ink hover:bg-aurora transition-colors cursor-pointer"
          >
            <Icon name="back" size={22} />
          </button>
        }
        rightActions={
          <span className="text-sub font-bold text-primary tabular-nums whitespace-nowrap">
            Q{currentIndex + 1} / {TOTAL_DISPLAY_QUESTIONS}
          </span>
        }
      />

      {/* Progress Bar */}
      <div
        role="progressbar"
        aria-valuenow={progressPercent}
        aria-valuemin={0}
        aria-valuemax={100}
        className="mt-3 h-[4px] w-full rounded-pill bg-line overflow-hidden"
      >
        <div
          className="h-full rounded-pill bg-primary transition-all duration-300"
          style={{ width: `${Math.max(progressPercent, 8)}%` }}
        />
      </div>

      {/* Hint Pill */}
      <div className="mt-5">
        <Chip variant="blue" size="sm">
          跟著直覺選擇就好
        </Chip>
      </div>

      {/* Question Prompt */}
      <Heading level="h2" className="mt-4 leading-[1.45]">
        {question.prompt}
      </Heading>

      {/* Answer Options */}
      <div className="mt-6 flex flex-col gap-3" role="radiogroup" aria-label="選項">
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
                'w-full flex items-center gap-3.5 px-4 py-4 rounded-button text-left transition-all duration-150 cursor-pointer',
                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
                isSelected
                  ? 'bg-aurora border-[1.5px] border-primary shadow-card'
                  : 'bg-white border border-transparent shadow-card hover:border-line',
              ].join(' ')}
            >
              <span
                className={[
                  'size-8 rounded-pill flex items-center justify-center shrink-0 text-sub font-bold transition-colors',
                  isSelected ? 'bg-primary text-white' : 'bg-canvas text-muted',
                ].join(' ')}
              >
                {isSelected ? <Icon name="check" size={16} /> : opt.key}
              </span>
              <span
                className={[
                  'text-body leading-[1.45]',
                  isSelected ? 'font-bold text-primary' : 'font-normal text-ink',
                ].join(' ')}
              >
                {opt.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Bottom Actions */}
      <div className="mt-auto pt-8 flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <Button variant="secondary" onClick={handlePrev} className="w-[104px] shrink-0">
            上一題
          </Button>
          <Button
            variant="primary"
            fullWidth
            disabled={!selectedKey}
            onClick={handleNext}
          >
            {isLastSample ? '查看測驗結果 →' : '下一題 →'}
          </Button>
        </div>
        <Text variant="caption" className="text-center">
          你的回答只用於價值觀分析，不會逐題公開。
        </Text>
      </div>
    </SafeAreaLayout>
  );
}

export default QuizQuestionPage;
