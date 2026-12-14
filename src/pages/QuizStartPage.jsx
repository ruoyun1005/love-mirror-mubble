import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Button,
  Card,
  Heading,
  Icon,
  PersonaCanvas,
  SafeAreaLayout,
  Text,
  getPersonaById,
} from '../design-system';
import { useQuizDetail } from '../hooks/useQuizDetail';

const QUIZ_NOTES = [
  '跟著直覺選，沒有標準答案',
  '回答只用於價值觀分析，不會逐題公開',
  '完成後解鎖你的角色，帶進更衣室',
];

/**
 * 06-1 測驗開始頁 (Figma node 116:2562)
 */
export function QuizStartPage() {
  const navigate = useNavigate();
  const { quizId = 'intimacy' } = useParams();
  const { status, quiz, error, reload } = useQuizDetail(quizId);

  if (status === 'loading') {
    return (
      <SafeAreaLayout contentClassName="pt-8 items-center justify-center gap-3">
        <PersonaCanvas personaId="star" size={88} showDefaultOutfit={false} />
        <Text variant="sub">載入測驗資訊中…</Text>
      </SafeAreaLayout>
    );
  }

  if (status === 'error' || !quiz) {
    return (
      <SafeAreaLayout contentClassName="pt-12">
        <Card className="py-10 flex flex-col items-center text-center gap-3 rounded-[24px]">
          <PersonaCanvas personaId="star" size={84} showDefaultOutfit={false} />
          <Heading level="h3">無法載入測驗</Heading>
          <Text variant="sub">{error || '找不到這份測驗'}</Text>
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

  const fourPersonas = (quiz.fourPersonas || ['cookie', 'ladybug', 'star', 'green-apple']).map(
    (id) => getPersonaById(id),
  );

  return (
    <SafeAreaLayout padded={false} contentClassName="pt-0">
      {/* Top Pink-Lavender Hero Stage */}
      <section
        className="relative w-full h-[328px] overflow-hidden shrink-0"
        style={{
          backgroundImage: 'linear-gradient(180deg, #f9a8d4 0%, #fce7f3 65%, #fdf2f8 100%)',
        }}
      >
        <button
          type="button"
          onClick={() => navigate('/quiz')}
          aria-label="返回心理測驗總覽"
          className="absolute left-4 top-12 z-20 inline-flex items-center justify-center size-[44px] rounded-full bg-white shadow-card text-ink hover:bg-aurora transition-colors cursor-pointer"
        >
          <Icon name="back" size={20} />
        </button>

        {/* Floating 4 Personas */}
        <div aria-hidden="true" className="absolute -left-5 top-14 -rotate-12 pointer-events-none">
          <PersonaCanvas personaId={fourPersonas[0].id} size={136} showDefaultOutfit={false} />
        </div>
        <div aria-hidden="true" className="absolute -left-2 bottom-2 pointer-events-none">
          <PersonaCanvas personaId={fourPersonas[1].id} size={112} showDefaultOutfit={false} />
        </div>
        <div
          aria-hidden="true"
          className="absolute left-1/2 -translate-x-1/2 top-[110px] pointer-events-none"
        >
          <PersonaCanvas personaId={fourPersonas[2].id} size={160} showDefaultOutfit={false} />
        </div>
        <div aria-hidden="true" className="absolute right-2 top-16 pointer-events-none">
          <PersonaCanvas personaId={fourPersonas[3].id} size={124} showDefaultOutfit={false} />
        </div>
      </section>

      {/* Bottom White Sheet */}
      <div className="relative z-10 -mt-7 flex-1 flex flex-col bg-white rounded-t-[32px] px-6 pt-6 pb-8">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center h-[28px] px-3 rounded-pill bg-rose text-[#9d174d] text-caption font-bold">
            價值觀測驗 {quiz.index || 1} / 5
          </span>
          <span className="inline-flex items-center h-[28px] px-3 rounded-pill bg-[#f3f4f6] text-muted text-caption font-medium">
            {quiz.questions?.length ?? quiz.questionsCount} 題 · {quiz.duration}
          </span>
        </div>

        <h1 className="mt-4 font-display text-[28px] leading-tight text-ink">{quiz.title}</h1>
        <Text variant="body" className="mt-2.5 text-muted leading-relaxed">
          {quiz.subtitle}看看你最像這 4 位裡的哪一位。
        </Text>

        {/* 4 Candidate Personas Preview */}
        <div className="mt-5 grid grid-cols-4 gap-2">
          {fourPersonas.map((persona) => (
            <div key={persona.id} className="flex flex-col items-center gap-1.5">
              <PersonaCanvas personaId={persona.id} size={56} showDefaultOutfit={false} />
              <span className="text-caption font-bold text-[#9d174d] text-center whitespace-nowrap">
                {persona.name}
              </span>
            </div>
          ))}
        </div>

        {/* 3 Numbered Guidelines */}
        <div className="mt-5 rounded-[20px] bg-canvas p-4 flex flex-col gap-3">
          {QUIZ_NOTES.map((note, idx) => (
            <div key={note} className="flex items-center gap-3">
              <span className="size-[22px] rounded-full bg-rose text-[#9d174d] text-caption font-bold inline-flex items-center justify-center shrink-0">
                {idx + 1}
              </span>
              <span className="text-sub text-ink">{note}</span>
            </div>
          ))}
        </div>

        <div className="mt-auto pt-6">
          <Button variant="cta" fullWidth onClick={() => navigate(`/quiz/${quiz.id}`)}>
            開始測驗
          </Button>
        </div>
      </div>
    </SafeAreaLayout>
  );
}

export default QuizStartPage;
