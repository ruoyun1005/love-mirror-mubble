import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button, PersonaCanvas, SafeAreaLayout, getPersonaById } from '../design-system';
import { useMe } from '../hooks/useMe';
import { useQuizResult } from '../hooks/useQuizResult';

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

const MIN_REVEAL_MS = 600;

function AnimatedRewardNumber({ target }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!target || target <= 0) {
      setDisplay(0);
      return undefined;
    }
    let frame = 0;
    const totalFrames = 18;
    const timer = setInterval(() => {
      frame += 1;
      const progress = Math.min(1, frame / totalFrames);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(target * eased));
      if (frame >= totalFrames) {
        clearInterval(timer);
      }
    }, 24);
    return () => clearInterval(timer);
  }, [target]);

  return <span className="tabular-nums">+{display}</span>;
}

/**
 * 07-1 測驗完成・解鎖角色 (Figma node 117:2626)
 */
export function QuizUnlockPage() {
  const navigate = useNavigate();
  const { quizId = 'intimacy' } = useParams();
  const { coins } = useMe();
  const { status, result, error, reload } = useQuizResult(quizId);
  const [minDelayDone, setMinDelayDone] = useState(false);

  // 揭曉前畫面至少停留 600ms，避免載入太快一閃而過
  useEffect(() => {
    setMinDelayDone(false);
    const timer = setTimeout(() => setMinDelayDone(true), MIN_REVEAL_MS);
    return () => clearTimeout(timer);
  }, [quizId]);

  const handleRetry = () => {
    setMinDelayDone(false);
    setTimeout(() => setMinDelayDone(true), MIN_REVEAL_MS);
    reload();
  };

  const isRevealing = status === 'loading' || !minDelayDone;
  const resolvedPersonaId = result?.personaTag?.personaId || null;
  const isError = !isRevealing && (status === 'error' || !resolvedPersonaId);
  const isReady = !isRevealing && status === 'ready' && Boolean(resolvedPersonaId);

  const persona = resolvedPersonaId ? getPersonaById(resolvedPersonaId) : null;
  const tagName = result?.personaTag?.name || persona?.name || '';
  const tagline =
    result?.personaTag?.tagline || (persona ? `${persona.shapeName} · 遇見更完整的自己` : '');

  const coinsEarned = result?.coinsEarned || [];
  const quizReward = coinsEarned.find((c) => c.type === 'quiz');
  const achReward = coinsEarned.find((c) => c.type === 'achievement');
  const rewardAlreadyClaimed = Boolean(result?.rewardAlreadyClaimed && coinsEarned.length === 0);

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

        {/* State 1: Revealing (loading or within 600ms minimum ritual hold) */}
        {isRevealing && (
          <div className="relative z-10 flex flex-col items-center text-center">
            <div
              aria-hidden="true"
              className="size-[164px] rounded-full bg-white/90 border-2 border-primary/20 shadow-[0_12px_36px_rgba(79,70,229,0.16)] flex items-center justify-center animate-pulse"
            >
              <div className="size-[116px] rounded-full bg-gradient-to-br from-aurora via-lavender/60 to-rose/50 flex items-center justify-center">
                <span className="font-display text-[56px] text-primary leading-none">?</span>
              </div>
            </div>
            <h1 className="mt-7 font-display text-[28px] leading-tight text-ink">
              正在揭曉角色…
            </h1>
          </div>
        )}

        {/* State 2: Error (never show fallback persona) */}
        {isError && (
          <div className="relative z-10 flex flex-col items-center text-center gap-4 max-w-[280px]">
            <div
              aria-hidden="true"
              className="size-[124px] rounded-full bg-white/90 border-2 border-dashed border-line flex items-center justify-center shadow-card"
            >
              <span className="font-display text-[44px] text-hint leading-none">?</span>
            </div>
            <h1 className="font-display text-[26px] leading-tight text-ink">角色揭曉失敗</h1>
            <p className="text-sub text-muted">{error || '暫時無法讀取測驗結果，請再試一次。'}</p>
            <Button variant="cta" fullWidth onClick={handleRetry} className="mt-1">
              重新整理
            </Button>
          </div>
        )}

        {/* State 3: Ready (revealed with scale + fade animation) */}
        {isReady && persona && (
          <>
            <div className="relative z-10 flex flex-col items-center text-center mt-12 animate-reveal-pop">
              <span className="inline-flex items-center h-[32px] px-4 rounded-pill bg-white text-teal text-sub font-bold shadow-card">
                新角色解鎖！
              </span>

              <div className="mt-8">
                <PersonaCanvas personaId={persona.id} size={172} showDefaultOutfit={false} />
              </div>

              <h1 className="mt-6 font-display text-[36px] leading-tight text-ink">{tagName}</h1>
              <p className="mt-2 text-body text-muted">{tagline}</p>

              {/* Coin Rewards Feedback */}
              <div className="mt-3.5 flex flex-col items-center gap-1.5">
                {quizReward && (
                  <span className="inline-flex items-center gap-1.5 h-[32px] px-4 rounded-pill bg-[#fef3c7] text-[#92400e] text-sub font-bold shadow-card animate-bounce">
                    ◉ <AnimatedRewardNumber target={quizReward.amount} /> 泡泡幣
                  </span>
                )}
                {achReward && (
                  <span className="inline-flex items-center gap-1 h-[26px] px-3 rounded-pill bg-white/95 text-primary text-caption font-bold shadow-card">
                    🏆 <AnimatedRewardNumber target={achReward.amount} /> 成就獎勵
                  </span>
                )}
                {rewardAlreadyClaimed && (
                  <p className="text-caption font-medium text-muted">
                    這份測驗的泡泡幣已經領過囉
                  </p>
                )}
                <span className="mt-0.5 inline-flex items-center gap-1.5 h-[26px] px-3 rounded-pill bg-white/75 text-muted text-caption font-bold tabular-nums">
                  目前泡泡幣 ◉ {coins}
                </span>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="relative z-20 w-full mt-20 flex flex-col items-center gap-4 animate-reveal-pop">
              <Button variant="cta" fullWidth onClick={() => navigate(`/quiz/${quizId}/result`)}>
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
          </>
        )}
      </div>
    </SafeAreaLayout>
  );
}

export default QuizUnlockPage;
