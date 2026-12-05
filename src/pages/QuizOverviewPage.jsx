import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Card,
  FloatingDock,
  PersonaCanvas,
  SafeAreaLayout,
  Text,
} from '../design-system';

export const VALUE_QUIZZES = [
  {
    id: 'intimacy',
    index: 1,
    title: '親密關係與承諾價值',
    subtitle: '你理想中的親密，會是什麼模樣？',
    questionsCount: 14,
    duration: '約 3 分鐘',
    personaId: 'cookie',
    pairPersonas: ['cookie', 'ladybug'],
    fourPersonas: ['cookie', 'ladybug', 'star', 'green-apple'],
    tileBg: 'bg-rose/70',
    completed: true,
    resultPersonaId: 'green-apple',
    resultTagline: '像疊疊石，一層一層一起長高',
    resultShortTag: '疊疊石 · 一層一層，一起長高',
  },
  {
    id: 'equality',
    index: 2,
    title: '平等與性別角色價值',
    subtitle: '在關係裡，找到彼此舒服的位置。',
    questionsCount: 14,
    duration: '約 3 分鐘',
    personaId: 'octopus',
    pairPersonas: ['octopus', 'cheese-wedge'],
    fourPersonas: ['octopus', 'cheese-wedge', 'bear', 'arrow'],
    tileBg: 'bg-blue/70',
    completed: false,
    resultPersonaId: 'octopus',
    resultTagline: '像方方，穩穩承接彼此的平等',
    resultShortTag: '方方 · 穩穩承接彼此的平等',
  },
  {
    id: 'finance',
    index: 3,
    title: '金錢與經濟價值',
    subtitle: '從金錢選擇，看見你的安心感。',
    questionsCount: 14,
    duration: '約 3 分鐘',
    personaId: 'peach',
    pairPersonas: ['squirrel', 'peach'],
    fourPersonas: ['squirrel', 'peach', 'cube', 'sun'],
    tileBg: 'bg-peach/70',
    completed: false,
    resultPersonaId: 'peach',
    resultTagline: '像花瓣，溫柔地彼此分享與互助',
    resultShortTag: '花瓣 · 溫柔地彼此分享與互助',
  },
  {
    id: 'family',
    index: 4,
    title: '家庭與未來生涯價值',
    subtitle: '關於家、未來與想一起走的路。',
    questionsCount: 14,
    duration: '約 3 分鐘',
    personaId: 'capybara',
    pairPersonas: ['capybara', 'rocket'],
    fourPersonas: ['capybara', 'rocket', 'avocado', 'crab'],
    tileBg: 'bg-mint/70',
    completed: false,
    resultPersonaId: 'capybara',
    resultTagline: '像串串，把溫暖的連結串在一起',
    resultShortTag: '串串 · 把溫暖的連結串在一起',
  },
  {
    id: 'autonomy',
    index: 5,
    title: '自主、個人自由與成長價值',
    subtitle: '靠近彼此，也保留自己的光。',
    questionsCount: 14,
    duration: '約 3 分鐘',
    personaId: 'crescent-moon',
    pairPersonas: ['bluebird', 'heart'],
    fourPersonas: ['bluebird', 'heart', 'crescent-moon', 'fox'],
    tileBg: 'bg-lavender/80',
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

/**
 * 06 心理測驗總覽 (Figma node 93:1839)
 */
export function QuizOverviewPage({ quizzes = VALUE_QUIZZES, unlockedCount = 5 }) {
  const navigate = useNavigate();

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
      {/* Header */}
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-[27px] leading-tight text-ink">一點一點，認識自己。</h1>
        <Text variant="sub" className="text-muted">
          5 大價值觀 · 沒有標準答案，只有真實的你
        </Text>
      </div>

      {/* Deep Indigo 20 Personas Banner */}
      <button
        type="button"
        onClick={() => navigate('/personas')}
        className="relative w-full h-[104px] rounded-[24px] overflow-hidden px-5 py-4 text-left flex flex-col justify-between cursor-pointer transition-transform duration-150 hover:scale-[1.01] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        style={{
          backgroundImage: 'linear-gradient(135deg, #27236f 0%, #4f46e5 100%)',
        }}
      >
        <div className="relative z-10 pr-28">
          <p className="text-[17px] font-bold text-white leading-snug">我的 20 人格角色圖鑑</p>
          <p className="text-sub text-[#c7d2fe] mt-0.5">已解鎖 {unlockedCount} / 20 個角色</p>
        </div>

        {/* Progress Bar */}
        <div className="relative z-10 w-[160px] h-[6px] rounded-pill bg-white/20 overflow-hidden">
          <div
            className="h-full rounded-pill bg-[#facc15]"
            style={{ width: `${Math.round((unlockedCount / 20) * 100)}%` }}
          />
        </div>

        {/* Right Personas Trio */}
        <div aria-hidden="true" className="absolute right-[72px] top-[24px] pointer-events-none">
          <PersonaCanvas personaId="octopus" size={48} showDefaultOutfit={false} />
        </div>
        <div aria-hidden="true" className="absolute right-[16px] top-[10px] pointer-events-none">
          <PersonaCanvas personaId="peach" size={56} showDefaultOutfit={false} />
        </div>
        <div aria-hidden="true" className="absolute right-[34px] bottom-[-8px] pointer-events-none">
          <PersonaCanvas personaId="capybara" size={50} showDefaultOutfit={false} />
        </div>
      </button>

      {/* 5 Value Quiz Cards */}
      <div className="flex flex-col gap-3 pb-2">
        {quizzes.map((quiz) => (
          <Card
            key={quiz.id}
            padding="sm"
            interactive
            onClick={() =>
              navigate(quiz.completed ? `/quiz/${quiz.id}/result` : `/quiz/${quiz.id}/start`)
            }
            className="flex items-center gap-3.5 rounded-[22px] shadow-card"
          >
            {/* Left Dual-Persona Tile */}
            <div
              className={[
                'relative size-[74px] rounded-[18px] overflow-hidden shrink-0',
                quiz.tileBg || 'bg-aurora',
              ].join(' ')}
            >
              <div className="absolute left-1 top-1.5">
                <PersonaCanvas
                  personaId={quiz.pairPersonas?.[0] || quiz.personaId}
                  size={42}
                  showDefaultOutfit={false}
                />
              </div>
              <div className="absolute right-1 bottom-1">
                <PersonaCanvas
                  personaId={quiz.pairPersonas?.[1] || quiz.personaId}
                  size={40}
                  showDefaultOutfit={false}
                />
              </div>
            </div>

            {/* Middle Text */}
            <div className="min-w-0 flex-1">
              <p className="text-[16px] font-bold text-ink leading-snug">{quiz.title}</p>
              <p className="text-caption text-muted mt-1 leading-snug">{quiz.subtitle}</p>
              <p className="text-caption text-hint mt-1.5 tabular-nums">
                {quiz.questionsCount} 題 · {quiz.duration}
              </p>
            </div>

            {/* Right Status Pill */}
            {quiz.completed ? (
              <span className="inline-flex items-center justify-center h-[30px] px-3 rounded-pill bg-[#ccfbf1] text-teal text-caption font-bold whitespace-nowrap shrink-0">
                已完成 ✓
              </span>
            ) : (
              <span className="inline-flex items-center justify-center h-[30px] px-3.5 rounded-pill bg-primary text-white text-caption font-bold whitespace-nowrap shrink-0">
                開始 →
              </span>
            )}
          </Card>
        ))}
      </div>
    </SafeAreaLayout>
  );
}

export default QuizOverviewPage;
