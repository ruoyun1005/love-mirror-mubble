import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Button,
  Card,
  Icon,
  PersonaCanvas,
  SafeAreaLayout,
  Text,
  getPersonaById,
} from '../design-system';
import { VALUE_QUIZZES } from './QuizOverviewPage';

const TOP_MATCHES = [
  { id: 'ayang', name: '阿楊', personaId: 'crescent-moon', avatarBg: 'bg-aurora', score: 94 },
  { id: 'ayan', name: '阿言', personaId: 'cookie', avatarBg: 'bg-rose', score: 93 },
  { id: 'acheng', name: '阿澄', personaId: 'peach', avatarBg: 'bg-peach', score: 92 },
];

/**
 * 08 測驗結果與分享 (Figma node 93:2084)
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
    <SafeAreaLayout contentClassName="pt-4 sm:safe-area-top pb-8 gap-4">
      {/* Header */}
      <header className="flex items-center gap-3 w-full">
        <button
          type="button"
          onClick={() => navigate('/quiz')}
          aria-label="返回心理測驗"
          className="inline-flex items-center justify-center size-[44px] rounded-full bg-white shadow-card text-ink hover:bg-aurora transition-colors cursor-pointer shrink-0"
        >
          <Icon name="back" size={20} />
        </button>
        <h1 className="text-h3 font-bold text-ink">你的戀愛價值觀</h1>
      </header>

      {/* Mint-to-Cream Result Showcase Card */}
      <div
        className="rounded-[28px] p-6 flex flex-col gap-3"
        style={{
          backgroundImage: 'linear-gradient(180deg, #dcfce7 0%, #f0fdf4 45%, #fef9c3 100%)',
        }}
      >
        <div className="flex items-center justify-between">
          <span className="text-caption font-bold text-[#166534] tracking-wider">
            LOVE MIRROR BUBBLE
          </span>
          <span className="text-caption font-bold text-[#166534] tabular-nums">2026.12.02</span>
        </div>

        <p className="text-sub font-medium text-[#15803d]">{quiz.title}</p>

        {/* Centered Persona */}
        <div className="flex items-center justify-center py-4">
          <PersonaCanvas personaId={persona.id} size={168} showDefaultOutfit={false} />
        </div>

        <h2 className="font-display text-[32px] leading-tight text-ink">{persona.name}</h2>

        <div>
          <span className="inline-flex items-center justify-center bg-white rounded-pill px-4 h-[32px] text-sub font-bold text-[#15803d]">
            {quiz.resultTagline || `像${persona.shapeName}，讓愛持續生長`}
          </span>
        </div>

        <Text variant="sub" className="text-muted leading-[1.7] pt-1">
          你相信，好的關係不是找到完美的人，而是陪彼此慢慢成為更喜歡的自己。願意溝通、一起嘗試，也為對方的進步喝采。
        </Text>
      </div>

      {/* Share CTA */}
      <Button variant="cta" fullWidth onClick={handleExport}>
        {exported ? '已匯出分享圖卡 ✓' : '匯出分享圖卡'}
      </Button>

      {/* Top 3 Compatible Users */}
      <div className="pt-2 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <Text variant="bodyBold">與此角色最合拍的 3 位用戶</Text>
          <button
            type="button"
            onClick={() => navigate('/explore')}
            className="text-sub font-bold text-primary hover:underline cursor-pointer"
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
              className="flex flex-col items-center text-center gap-1.5 rounded-[20px]"
            >
              <div
                className={[
                  'size-[56px] rounded-[16px] flex items-center justify-center',
                  user.avatarBg,
                ].join(' ')}
              >
                <PersonaCanvas personaId={user.personaId} size={46} showDefaultOutfit={false} />
              </div>
              <p className="text-sub font-bold text-ink mt-0.5">{user.name}</p>
              <p className="text-caption font-bold text-teal tabular-nums">{user.score}%</p>
              <span className="text-caption font-bold text-primary">點選破冰 →</span>
            </Card>
          ))}
        </div>
      </div>
    </SafeAreaLayout>
  );
}

export default QuizResultPage;
