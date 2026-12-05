import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BannerCard,
  Card,
  FloatingDock,
  Heading,
  Icon,
  PersonaCanvas,
  SafeAreaLayout,
  Text,
} from '../design-system';

export const VALUE_QUIZZES = [
  {
    id: 'intimacy',
    title: '親密關係與承諾價值',
    subtitle: '你理想中的親密，會是什麼模樣？',
    questionsCount: 14,
    duration: '約 3 分鐘',
    personaId: 'cookie',
    tileBg: 'bg-blue',
    completed: true,
    resultPersonaId: 'green-apple',
  },
  {
    id: 'equality',
    title: '平等與性別角色價值',
    subtitle: '在關係裡，找到彼此舒服的位置。',
    questionsCount: 14,
    duration: '約 3 分鐘',
    personaId: 'octopus',
    tileBg: 'bg-lavender',
    completed: true,
    resultPersonaId: 'octopus',
  },
  {
    id: 'finance',
    title: '金錢與經濟價值',
    subtitle: '從金錢選擇，看見你的安心感。',
    questionsCount: 14,
    duration: '約 3 分鐘',
    personaId: 'peach',
    tileBg: 'bg-peach',
    completed: true,
    resultPersonaId: 'peach',
  },
  {
    id: 'family',
    title: '家庭與未來生涯價值',
    subtitle: '關於家、未來與想一起走的路。',
    questionsCount: 14,
    duration: '約 3 分鐘',
    personaId: 'capybara',
    tileBg: 'bg-mint',
    completed: true,
    resultPersonaId: 'capybara',
  },
  {
    id: 'autonomy',
    title: '自主、個人自由與成長價值',
    subtitle: '靠近彼此，也保留自己的光。',
    questionsCount: 14,
    duration: '約 3 分鐘',
    personaId: 'crescent-moon',
    tileBg: 'bg-rose',
    completed: true,
    resultPersonaId: 'crescent-moon',
  },
];

const DOCK_ROUTES = {
  quiz: '/quiz',
  chat: '/chat',
  explore: '/explore',
  wardrobe: '/wardrobe',
  profile: '/profile',
};

/**
 * 06 心理測驗總覽 (Figma node 65:1267)
 */
export function QuizOverviewPage({ quizzes = VALUE_QUIZZES, unlockedCount = 5 }) {
  const navigate = useNavigate();

  return (
    <SafeAreaLayout
      contentClassName="pt-3 sm:safe-area-top gap-4"
      footer={
        <FloatingDock
          activeTab="quiz"
          onSelect={(tabId) => navigate(DOCK_ROUTES[tabId] || '/explore')}
        />
      }
    >
      {/* Header */}
      <div className="flex flex-col gap-1.5">
        <Heading level="h1">一點一點，認識自己。</Heading>
        <Text variant="sub">5 大價值觀 &nbsp;·&nbsp; 沒有標準答案，只有真實的你</Text>
      </div>

      {/* 20 Personas Banner */}
      <BannerCard
        tone="lavender"
        onClick={() => navigate('/personas')}
        leading={<PersonaCanvas personaId="star" size={56} />}
        trailing={<Icon name="arrowRight" size={20} className="text-primary" />}
      >
        <p className="text-body font-bold text-ink">我的 20 人格角色圖鑑</p>
        <p className="text-caption font-normal text-purple mt-0.5">
          已解鎖 {unlockedCount} / 20 個角色
        </p>
      </BannerCard>

      {/* 5 Value Quiz Cards */}
      <div className="flex flex-col gap-3 pb-2">
        {quizzes.map((quiz) => (
          <Card
            key={quiz.id}
            padding="sm"
            interactive
            onClick={() => navigate(`/quiz/${quiz.id}`)}
            className="flex items-center gap-3.5"
          >
            <div
              className={[
                'size-[64px] rounded-input flex items-center justify-center shrink-0',
                quiz.tileBg,
              ].join(' ')}
            >
              <PersonaCanvas personaId={quiz.personaId} size={60} />
            </div>

            <div className="min-w-0 flex-1 flex flex-col gap-1">
              <p className="text-body font-bold text-ink truncate">{quiz.title}</p>
              <p className="text-caption text-muted truncate">{quiz.subtitle}</p>
              <div className="flex items-center justify-between gap-2 pt-0.5">
                <span className="text-caption text-hint">
                  {quiz.questionsCount} 題 · {quiz.duration}
                </span>
                {quiz.completed ? (
                  <span className="text-caption font-bold text-teal whitespace-nowrap">
                    已完成 ✓
                  </span>
                ) : (
                  <span className="text-caption font-bold text-primary whitespace-nowrap">
                    開始測驗 →
                  </span>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </SafeAreaLayout>
  );
}

export default QuizOverviewPage;
