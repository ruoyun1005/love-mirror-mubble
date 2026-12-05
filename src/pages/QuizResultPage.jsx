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
  TopBar,
  getPersonaById,
} from '../design-system';
import { VALUE_QUIZZES } from './QuizOverviewPage';

const TOP_MATCHES = [
  { id: 'ayang', name: '阿楊', personaId: 'crescent-moon', score: 94 },
  { id: 'ayan', name: '阿言', personaId: 'cookie', score: 93 },
  { id: 'acheng', name: '阿澄', personaId: 'peach', score: 92 },
];

/**
 * 08 測驗結果與分享 (Figma node 65:1512)
 */
export function QuizResultPage() {
  const navigate = useNavigate();
  const { quizId = 'intimacy' } = useParams();
  const [exported, setExported] = useState(false);

  const quiz = VALUE_QUIZZES.find((q) => q.id === quizId) || VALUE_QUIZZES[0];
  const persona = getPersonaById(quiz.resultPersonaId || 'green-apple');

  const handleExport = () => {
    setExported(true);
    setTimeout(() => setExported(false), 2500);
  };

  return (
    <SafeAreaLayout contentClassName="pt-3 sm:safe-area-top pb-8 gap-4">
      <TopBar
        title="你的戀愛價值觀"
        leading={
          <button
            type="button"
            onClick={() => navigate('/quiz')}
            aria-label="返回心理測驗"
            className="-ml-1.5 inline-flex items-center justify-center size-8 rounded-pill text-ink hover:bg-aurora transition-colors cursor-pointer"
          >
            <Icon name="back" size={22} />
          </button>
        }
      />

      {/* Mint Result Showcase Card */}
      <div className="bg-mint rounded-card p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <span className="text-caption font-bold text-teal tracking-wide">
            LOVE MIRROR BUBBLE
          </span>
          <span className="text-caption text-hint tabular-nums">2026.12.02</span>
        </div>

        <Text variant="sub">{quiz.title}</Text>

        {/* Centered Halo + Persona */}
        <div className="relative flex items-center justify-center py-2">
          <div
            aria-hidden="true"
            className="absolute size-[176px] rounded-pill bg-white/60 pointer-events-none"
          />
          <PersonaCanvas personaId={persona.id} size={172} className="relative z-10" />
        </div>

        <Heading level="h1">{persona.name}</Heading>

        <div>
          <span className="inline-flex items-center justify-center bg-white rounded-pill px-4 h-[30px] text-caption font-bold text-teal">
            像青蘋果，讓愛持續生長
          </span>
        </div>

        <Text variant="sub" className="leading-[1.6]">
          你相信，好的關係不是找到完美的人，
          <br />
          而是陪彼此慢慢成為更喜歡的自己。
          <br />
          願意溝通、一起嘗試，也為對方的進步喝采。
        </Text>
      </div>

      {/* Share CTA */}
      <Button
        variant="primary"
        fullWidth
        leftIcon={<Icon name="download" size={18} />}
        onClick={handleExport}
      >
        {exported ? '已匯出分享圖卡 ✓' : '匯出分享圖卡'}
      </Button>

      {/* Top 3 Compatible Users */}
      <div className="pt-1 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <Text variant="bodyBold">與此角色最合拍的 3 位用戶</Text>
          <button
            type="button"
            onClick={() => navigate('/explore')}
            className="text-caption font-bold text-primary hover:underline cursor-pointer"
          >
            查看全部 →
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          {TOP_MATCHES.map((user) => (
            <Card
              key={user.id}
              padding="sm"
              interactive
              onClick={() => navigate('/explore')}
              className="p-3 flex flex-col items-center gap-1.5"
            >
              <PersonaCanvas personaId={user.personaId} size={56} />
              <div className="w-full flex items-baseline justify-between gap-1 pt-1">
                <span className="text-sub font-bold text-ink truncate">{user.name}</span>
                <span className="text-caption font-bold text-teal tabular-nums">
                  {user.score}%
                </span>
              </div>
              <span className="w-full text-micro text-primary">點選破冰 →</span>
            </Card>
          ))}
        </div>
      </div>
    </SafeAreaLayout>
  );
}

export default QuizResultPage;
