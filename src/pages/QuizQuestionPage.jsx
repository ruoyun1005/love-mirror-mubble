import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Button,
  Card,
  Heading,
  Icon,
  PersonaCanvas,
  SafeAreaLayout,
  Text,
} from '../design-system';
import { useQuizDetail } from '../hooks/useQuizDetail';

/**
 * 07 心理測驗作答 (Figma node 93:2010)
 * 透過 useQuizDetail(quizId) 取得題目與選項，提交後寫入 quizApi。
 */
export function QuizQuestionPage() {
  const navigate = useNavigate();
  const { quizId = 'intimacy' } = useParams();
  const { status, quiz, error, submitting, reload, submit } = useQuizDetail(quizId);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [submitError, setSubmitError] = useState('');

  if (status === 'loading') {
    return (
      <SafeAreaLayout contentClassName="pt-12 items-center justify-center gap-3">
        <PersonaCanvas personaId="star" size={88} showDefaultOutfit={false} />
        <Text variant="sub">準備測驗題目中…</Text>
      </SafeAreaLayout>
    );
  }

  if (status === 'error' || !quiz || !quiz.questions?.length) {
    return (
      <SafeAreaLayout contentClassName="pt-12">
        <Card className="py-10 flex flex-col items-center text-center gap-3 rounded-[24px]">
          <PersonaCanvas personaId="star" size={84} showDefaultOutfit={false} />
          <Heading level="h3">無法載入測驗題目</Heading>
          <Text variant="sub">{error || '目前沒有可用的題目'}</Text>
          <div className="flex gap-2 mt-1">
            <Button variant="secondary" size="sm" onClick={() => navigate('/quiz')}>
              返回測驗列表
            </Button>
            <Button variant="primary" size="sm" onClick={() => reload()}>
              重新載入
            </Button>
          </div>
        </Card>
      </SafeAreaLayout>
    );
  }

  const questions = quiz.questions;
  const safeIndex = Math.min(currentIndex, questions.length - 1);
  const question = questions[safeIndex];
  const selectedOptionId = answers[question.id] || '';
  const isLast = safeIndex === questions.length - 1;
  const progressPercent = Math.round(((safeIndex + 1) / questions.length) * 100);
  const accentIds = quiz.fourPersonas || ['cookie', 'ladybug', 'star', 'green-apple'];

  const handleSelect = (optionId) => {
    setAnswers((prev) => ({ ...prev, [question.id]: optionId }));
  };

  const handleBack = () => {
    if (safeIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    } else {
      navigate('/quiz');
    }
  };

  const handleNext = async () => {
    if (!selectedOptionId || submitting) return;
    setSubmitError('');

    if (isLast) {
      try {
        await submit(answers);
        navigate(`/quiz/${quiz.id}/unlock`);
      } catch (err) {
        setSubmitError(err?.message || '提交測驗失敗，請稍後再試');
      }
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
        <div
          aria-hidden="true"
          className="absolute -right-5 top-[72px] -rotate-12 pointer-events-none"
        >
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
            disabled={submitting}
            aria-label="上一題或返回"
            className="inline-flex items-center justify-center size-[44px] rounded-full bg-white shadow-card text-ink hover:bg-aurora transition-colors cursor-pointer shrink-0 disabled:opacity-50"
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
            Q{safeIndex + 1} / {questions.length}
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
              const isSelected = selectedOptionId === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  disabled={submitting}
                  onClick={() => handleSelect(opt.id)}
                  className={[
                    'w-full flex items-center gap-3.5 p-3.5 rounded-[18px] text-left transition-all duration-150 cursor-pointer',
                    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60',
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

          {submitError && (
            <p className="mt-3 text-caption font-bold text-[#9d174d] text-center">{submitError}</p>
          )}

          <Text variant="caption" className="mt-5 text-hint text-center">
            你的回答只用於價值觀分析，不會逐題公開。
          </Text>
        </div>

        {/* Bottom Primary CTA */}
        <div className="relative z-10 mt-8">
          <Button
            variant="cta"
            fullWidth
            loading={submitting}
            disabled={!selectedOptionId}
            onClick={handleNext}
          >
            {isLast ? '完成測驗，解鎖角色' : '下一題'}
          </Button>
        </div>
      </div>
    </SafeAreaLayout>
  );
}

export default QuizQuestionPage;
