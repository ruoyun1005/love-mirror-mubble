import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Badge,
  Button,
  Card,
  Character,
  Chip,
  FloatingDock,
  Heading,
  Icon,
  PersonaCanvas,
  SafeAreaLayout,
  Text,
} from '../design-system';
import {
  RecommendationCard,
  RecommendationCardSkeleton,
} from '../components/RecommendationCard';
import { InviteSheet } from '../components/InviteSheet';
import { useRecommendations } from '../hooks/useRecommendations';
import { useInvites } from '../hooks/useInvites';
import { useMe } from '../hooks/useMe';
import { useQuizzes } from '../hooks/useQuizzes';

const FILTER_OPTIONS = [
  { id: 'high-match', label: '80% 以上適合' },
  { id: 'intimacy', label: '親密關係與承諾' },
  { id: 'equality', label: '平等與性別角色' },
  { id: 'finance', label: '金錢與經濟' },
  { id: 'family', label: '家庭與未來生涯' },
  { id: 'autonomy', label: '自主與成長' },
];

const NO_QUIZ_PERSONAS = [
  { id: 'cookie', size: 144, left: -34, top: 136, rotate: -10 },
  { id: 'heart', size: 132, left: 222, top: 138, rotate: 12 },
  { id: 'star', size: 142, left: -12, top: 62, rotate: -6 },
  { id: 'fox', size: 142, left: 204, top: 52, rotate: 10 },
  { id: 'green-apple', size: 164, left: 96, top: 96, rotate: 0 },
  { id: 'peach', size: 114, left: 32, top: 206, rotate: 8 },
  { id: 'bluebird', size: 84, left: 214, top: 226, rotate: 0 },
  { id: 'ladybug', size: 114, left: 120, top: 230, rotate: 4 },
];

const DOCK_ROUTES = {
  quiz: '/quiz',
  chat: '/chat',
  explore: '/explore',
  wardrobe: '/wardrobe',
  profile: '/profile',
};

/**
 * 03-0 探索・尚未做測驗 (Figma node 176:5382)
 */
function NoQuizCard({ nextQuiz, onStartQuiz }) {
  return (
    <div className="relative pt-1 pb-2">
      {/* Stacked background cards */}
      <div
        aria-hidden="true"
        className="absolute inset-x-2 top-1 bottom-2 rounded-[28px] bg-white opacity-55 -rotate-4 shadow-[0_6px_20px_rgba(79,70,229,0.08)] pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-1 top-2 bottom-1 rounded-[28px] bg-white opacity-75 rotate-3 shadow-[0_6px_20px_rgba(79,70,229,0.08)] pointer-events-none"
      />

      {/* Main White Card */}
      <Card
        padding="none"
        className="relative z-10 rounded-[28px] shadow-card-elevated overflow-hidden"
      >
        {/* Top Collage Stage */}
        <div
          className="relative w-full h-[310px] overflow-hidden"
          style={{
            backgroundImage: 'linear-gradient(162deg, #eef2ff 11%, #fce7f3 89%)',
          }}
        >
          {/* Floating ? Bubbles */}
          <div
            aria-hidden="true"
            className="absolute left-[74px] top-[30px] -rotate-10 size-[38px] rounded-full bg-white shadow-[0_4px_10px_rgba(79,70,229,0.18)] flex items-center justify-center z-20"
          >
            <span className="font-display text-[23px] text-primary leading-none">?</span>
          </div>
          <div
            aria-hidden="true"
            className="absolute left-[172px] top-[20px] rotate-6 size-[26px] rounded-full bg-white shadow-[0_4px_10px_rgba(79,70,229,0.18)] flex items-center justify-center z-20"
          >
            <span className="font-display text-[16px] text-primary leading-none">?</span>
          </div>
          <div
            aria-hidden="true"
            className="absolute right-[54px] top-[26px] rotate-12 size-[32px] rounded-full bg-white shadow-[0_4px_10px_rgba(79,70,229,0.18)] flex items-center justify-center z-20"
          >
            <span className="font-display text-[19px] text-primary leading-none">?</span>
          </div>

          {/* 8 Personas Collage */}
          {NO_QUIZ_PERSONAS.map((item) => (
            <div
              key={item.id}
              aria-hidden="true"
              className="absolute pointer-events-none"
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

        {/* Bottom Copy & CTA */}
        <div className="px-6 pt-5 pb-6 flex flex-col items-center text-center">
          <h2 className="font-display text-[24px] leading-snug text-ink">
            還不知道誰跟你同頻
          </h2>
          <Text variant="body" className="mt-2 text-muted">
            做完測驗才會推薦，做越多越準
          </Text>

          <div className="w-full mt-5">
            <Button variant="cta" fullWidth onClick={onStartQuiz}>
              做第一份測驗 →
            </Button>
          </div>

          <Text variant="label" className="mt-3 text-hint">
            {nextQuiz
              ? `${nextQuiz.questionsCount} 題 · ${nextQuiz.duration} · 隨時可以暫停`
              : '隨時可以暫停'}
          </Text>
        </div>
      </Card>
    </div>
  );
}

/**
 * 03 探索推薦 (Figma nodes 93:1435, 93:1563, 176:5382)
 */
export function ExplorePage({
  recommendations,
  unreadInvites,
  onSkip,
  onSendInvite,
}) {
  const navigate = useNavigate();
  const { status, candidates, errorMessage, reload, skip, sendInvite } = useRecommendations({
    initialCandidates: recommendations,
  });
  const { received } = useInvites();
  const { primaryPersonaId, primaryOutfit } = useMe();
  const { quizzes } = useQuizzes();
  const nextQuiz = quizzes.find((q) => !q.completed) || quizzes[0] || null;
  const resolvedUnreadInvites =
    typeof unreadInvites === 'number' ? unreadInvites : received.length;

  const [selectedFilter, setSelectedFilter] = useState('high-match');
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteTarget, setInviteTarget] = useState(null);
  const [sendingInvite, setSendingInvite] = useState(false);
  const [skippingId, setSkippingId] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (text, tone = 'error') => {
    setToast({ text, tone });
    setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 3000);
  };

  const visibleCandidates = useMemo(() => {
    const matched = candidates.filter((item) => item.categories?.includes(selectedFilter));
    if (selectedFilter === 'high-match') return matched;
    // 選了測驗主題時，卡片左上角也顯示同一個主題
    const label = FILTER_OPTIONS.find((option) => option.id === selectedFilter)?.label;
    return matched.map((item) => ({ ...item, categoryLabel: label }));
  }, [candidates, selectedFilter]);

  const currentCandidate = visibleCandidates[0] || null;
  const filterQuiz = quizzes.find((q) => q.id === selectedFilter);
  const needsQuiz = Boolean(filterQuiz && !filterQuiz.completed);

  const handleSkip = async (candidate) => {
    if (!candidate || skippingId) return;
    setSkippingId(candidate.id);
    try {
      await skip(candidate.id);
      onSkip?.(candidate);
    } catch (err) {
      showToast(err?.message || '略過失敗，請稍後再試');
    } finally {
      setSkippingId(null);
    }
  };

  const handleOpenInvite = (candidate) => {
    if (!candidate) return;
    setInviteTarget(candidate);
    setInviteOpen(true);
  };

  const handleConfirmInvite = async (candidate, payload) => {
    if (!candidate || sendingInvite) return;
    setSendingInvite(true);
    try {
      await sendInvite(candidate.id, {
        tagId: payload.tagId,
        message: payload.message,
      });
      onSendInvite?.(candidate, payload);
      setInviteOpen(false);
      setInviteTarget(null);
    } catch (err) {
      showToast(err?.message || '送出破冰邀請失敗，請稍後再試');
    } finally {
      setSendingInvite(false);
    }
  };

  const handleResetDeck = () => {
    reload({ resetMock: true });
  };

  return (
    <SafeAreaLayout
      contentClassName="pt-4 sm:safe-area-top gap-3"
      footer={
        <FloatingDock
          activeTab="explore"
          onSelect={(tabId) => navigate(DOCK_ROUTES[tabId] || '/explore')}
        />
      }
    >
      {/* Top Bar: Huninn Brand + Circular Notification Bell */}
      <header className="flex items-center justify-between gap-3 w-full">
        <span className="font-display text-[20px] leading-none text-primary">
          戀愛魔鏡泡泡
        </span>
        <button
          type="button"
          onClick={() => navigate('/invites')}
          aria-label={resolvedUnreadInvites > 0 ? `通知，${resolvedUnreadInvites} 則未讀` : '通知'}
          className="relative inline-flex items-center justify-center size-[44px] rounded-full bg-white shadow-card cursor-pointer hover:bg-aurora transition-colors focus-visible:outline-2 focus-visible:outline-primary"
        >
          <Icon name="bell" size={22} />
          {resolvedUnreadInvites > 0 && (
            <Badge variant="unread" className="absolute top-1 right-1">
              {resolvedUnreadInvites > 99 ? '99+' : resolvedUnreadInvites}
            </Badge>
          )}
        </button>
      </header>

      {/* Hero Heading & Subtitle */}
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-[27px] leading-[33.75px] text-ink">
          遇見，剛剛好的同頻。
        </h1>
        <Text variant="body" className="text-muted">
          不急著看外表，先讓價值觀說話。
        </Text>
      </div>

      {/* State: noQuiz (03-0) — 不出現橫幅、篩選籤與推薦卡 */}
      {status === 'noQuiz' ? (
        <NoQuizCard
          nextQuiz={nextQuiz}
          onStartQuiz={() => navigate(nextQuiz ? `/quiz/${nextQuiz.id}/start` : '/quiz')}
        />
      ) : (
        <>
          {/* Gradient Quiz Invitation Banner */}
          <button
            type="button"
            onClick={() => navigate('/quiz')}
            className="relative w-full h-[84px] rounded-[24px] bg-banner-gradient overflow-hidden pl-[18px] pr-[108px] py-4 text-left flex flex-col justify-center cursor-pointer transition-transform duration-150 hover:scale-[1.01] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <p className="relative z-10 text-[16px] font-bold leading-snug text-white whitespace-nowrap">
              你的同頻報告，已經準備好了
            </p>
            <p className="relative z-10 text-sub font-normal text-[#e0e7ff] mt-1 whitespace-nowrap">
              5 大價值觀，看看更完整的自己 →
            </p>

            {/* Dual Persona Accents: 18 愛心 + 我的代表角色（帶穿搭） */}
            <div
              aria-hidden="true"
              className="absolute right-[66px] top-[40px] pointer-events-none"
            >
              <PersonaCanvas personaId="heart" size={48} showDefaultOutfit={false} />
            </div>
            {primaryPersonaId && (
              <div
                aria-hidden="true"
                className="absolute -right-[6px] top-[8px] pointer-events-none"
              >
                <Character
                  id={primaryPersonaId}
                  outfit={primaryOutfit}
                  size={84}
                  showLimbs
                />
              </div>
            )}
          </button>

          {/* Filter Chips Row */}
          <div
            role="tablist"
            aria-label="推薦篩選條件"
            className="flex items-center gap-2 overflow-x-auto no-scrollbar -mx-6 px-6 py-0.5"
          >
            {FILTER_OPTIONS.map((option) => {
              const isSelected = selectedFilter === option.id;
              return (
                <Chip
                  key={option.id}
                  variant={isSelected ? 'solid' : 'default'}
                  size="md"
                  selected={isSelected}
                  onClick={() => setSelectedFilter(option.id)}
                  className="shrink-0"
                >
                  {option.label}
                </Chip>
              );
            })}
          </div>

          {/* Card Content Area */}
          <div className="pt-0.5">
            {status === 'loading' && <RecommendationCardSkeleton />}

            {status === 'error' && (
              <Card className="flex flex-col items-center text-center py-10 gap-3 rounded-[28px] shadow-card-elevated">
                <PersonaCanvas personaId="star" size={92} showDefaultOutfit={false} />
                <Heading level="h3">暫時無法載入推薦</Heading>
                <Text variant="sub" className="text-muted">
                  {errorMessage || '請檢查網路連線後再試一次。'}
                </Text>
                <Button variant="primary" size="sm" onClick={() => reload()} className="mt-1">
                  重新整理
                </Button>
              </Card>
            )}

            {status === 'ready' && currentCandidate && (
              <RecommendationCard
                candidate={currentCandidate}
                skipping={skippingId === currentCandidate.id}
                onSkip={handleSkip}
                onInvite={handleOpenInvite}
              />
            )}

            {status === 'ready' && !currentCandidate && (
              <Card className="flex flex-col items-center text-center py-10 gap-3 rounded-[28px] shadow-card-elevated">
                <PersonaCanvas personaId="star" size={96} showDefaultOutfit={false} />
                <Heading level="h3">
                  {needsQuiz ? '你還沒做這份測驗' : '這個分類目前沒有推薦人選'}
                </Heading>
                <Text variant="sub">
                  {needsQuiz
                    ? `完成「${filterQuiz.title}」就能看到這個主題的同頻推薦。`
                    : '可以切換上方價值觀篩選，或重新瀏覽剛剛略過的人選。'}
                </Text>
                {needsQuiz ? (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => navigate(`/quiz/${filterQuiz.id}/start`)}
                    className="mt-1"
                  >
                    前往做測驗
                  </Button>
                ) : (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={handleResetDeck}
                    className="mt-1"
                  >
                    重新查看推薦
                  </Button>
                )}
              </Card>
            )}
          </div>
        </>
      )}

      {/* 04 標籤破冰邀請 BottomSheet */}
      <InviteSheet
        candidate={inviteTarget}
        open={inviteOpen}
        sending={sendingInvite}
        onClose={() => setInviteOpen(false)}
        onConfirm={handleConfirmInvite}
      />

      {/* Toast Notification */}
      {toast && (
        <div
          role="alert"
          className="fixed top-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-pill bg-ink text-white text-sub font-bold shadow-float whitespace-nowrap"
        >
          {toast.text}
        </div>
      )}
    </SafeAreaLayout>
  );
}

export default ExplorePage;
