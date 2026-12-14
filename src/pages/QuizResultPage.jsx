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
  getPersonaById,
} from '../design-system';
import { useQuizResult } from '../hooks/useQuizResult';

/**
 * 08 測驗結果與分享 (Figma node 93:2084)
 * 透過 useQuizResult(quizId) 取得我的人格與動態計算的最合拍用戶。
 */
export function QuizResultPage() {
  const navigate = useNavigate();
  const { quizId = 'intimacy' } = useParams();
  const [exported, setExported] = useState(false);

  const { status, result, error, reload } = useQuizResult(quizId);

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

      {/* Loading */}
      {status === 'loading' && (
        <div className="rounded-[28px] bg-white p-6 h-[420px] animate-pulse shadow-card" />
      )}

      {/* Error */}
      {status === 'error' && (
        <Card className="py-10 flex flex-col items-center text-center gap-3 rounded-[24px]">
          <PersonaCanvas personaId="star" size={84} showDefaultOutfit={false} />
          <Heading level="h3">無法載入測驗結果</Heading>
          <Text variant="sub">{error || '請稍後再試'}</Text>
          <Button variant="primary" size="sm" onClick={() => reload()}>
            重新載入
          </Button>
        </Card>
      )}

      {/* Not completed yet */}
      {status === 'ready' && result && !result.completed && (
        <Card className="py-10 flex flex-col items-center text-center gap-3 rounded-[24px]">
          <PersonaCanvas personaId="star" size={88} showDefaultOutfit={false} />
          <Heading level="h3">你還沒做這份測驗喔</Heading>
          <Text variant="sub">完成「{result.quiz?.title}」就能解鎖專屬分析報告。</Text>
          <Button
            variant="cta"
            fullWidth
            onClick={() => navigate(`/quiz/${quizId}/start`)}
            className="mt-2"
          >
            開始這份測驗
          </Button>
        </Card>
      )}

      {/* Ready: Completed Result */}
      {status === 'ready' && result?.completed && result.personaTag && (() => {
        const persona = getPersonaById(result.personaTag.personaId);
        return (
          <>
            {/* Mint-to-Cream Result Showcase Card */}
            <div
              className="rounded-[28px] p-6 flex flex-col gap-3"
              style={{
                backgroundImage:
                  'linear-gradient(180deg, #dcfce7 0%, #f0fdf4 45%, #fef9c3 100%)',
              }}
            >
              <div className="flex items-center justify-between">
                <span className="text-caption font-bold text-[#166534] tracking-wider">
                  LOVE MIRROR BUBBLE
                </span>
                <span className="text-caption font-bold text-[#166534] tabular-nums">
                  {result.completedDate}
                </span>
              </div>

              <p className="text-sub font-medium text-[#15803d]">{result.quiz?.title}</p>

              {/* Centered Persona */}
              <div className="flex items-center justify-center py-4">
                <PersonaCanvas personaId={persona.id} size={168} showDefaultOutfit={false} />
              </div>

              <h2 className="font-display text-[32px] leading-tight text-ink">
                {result.personaTag.name}
              </h2>

              <div>
                <span className="inline-flex items-center justify-center bg-white rounded-pill px-4 h-[32px] text-sub font-bold text-[#15803d]">
                  {result.personaTag.tagline || `像${persona.shapeName}，讓愛持續生長`}
                </span>
              </div>

              <Text variant="sub" className="text-muted leading-[1.7] pt-1">
                {result.personaTag.description}
              </Text>
            </div>

            {/* Share CTA */}
            <Button variant="cta" fullWidth onClick={handleExport}>
              {exported ? '已匯出分享圖卡 ✓' : '匯出分享圖卡'}
            </Button>

            {/* Top Compatible Users (動態推薦) */}
            <div className="pt-2 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <Text variant="bodyBold">
                  與此角色最合拍的 {result.topMatches.length} 位用戶
                </Text>
                <button
                  type="button"
                  onClick={() => navigate('/explore')}
                  className="text-sub font-bold text-primary hover:underline cursor-pointer"
                >
                  查看全部 →
                </button>
              </div>

              {result.topMatches.length === 0 ? (
                <Card padding="md" className="text-center rounded-[20px]">
                  <Text variant="sub" className="text-muted">
                    目前沒有新的同頻推薦對象，去探索頁看看吧！
                  </Text>
                </Card>
              ) : (
                <div className="grid grid-cols-3 gap-2.5">
                  {result.topMatches.map((user) => (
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
                        <PersonaCanvas
                          personaId={user.personaId}
                          size={46}
                          showDefaultOutfit={false}
                        />
                      </div>
                      <p className="text-sub font-bold text-ink mt-0.5 truncate w-full">
                        {user.name}
                      </p>
                      <p className="text-caption font-bold text-teal tabular-nums">
                        {user.score}%
                      </p>
                      <span className="text-caption font-bold text-primary">點選破冰 →</span>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </>
        );
      })()}
    </SafeAreaLayout>
  );
}

export default QuizResultPage;
