import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Badge,
  BottomSheet,
  Button,
  Card,
  CardStage,
  Chip,
  FloatingDock,
  Heading,
  Icon,
  PersonaCanvas,
  SafeAreaLayout,
  Text,
} from '../design-system';

const FILTER_OPTIONS = [
  { id: 'all', label: '全部推薦' },
  { id: 'high-match', label: '90% 以上高契合' },
  { id: 'intimacy', label: '親密關係與承諾' },
];

const DEFAULT_RECOMMENDATIONS = [
  {
    id: 'ayang',
    name: '阿楊',
    age: 23,
    city: '台北市',
    categoryLabel: '親密關係與承諾',
    bio: '喜歡一起散步，也珍惜各自發呆的時間。',
    personaId: 'crescent-moon',
    stageTone: 'lavender-rose',
    matchScore: 94,
    categories: ['high-match', 'intimacy'],
    tags: [
      { label: '隱私界線型', variant: 'lavender' },
      { label: '共享互助型', variant: 'peach' },
      { label: '長期承諾型', variant: 'rose' },
    ],
  },
  {
    id: 'xiaomu',
    name: '小沐',
    age: 24,
    city: '新北市',
    categoryLabel: '生活與成長節奏',
    bio: '週末喜歡找安靜的咖啡店看書，期待一起慢慢成長。',
    personaId: 'green-apple',
    stageTone: 'mint',
    matchScore: 91,
    categories: ['high-match'],
    tags: [
      { label: '共同成長型', variant: 'mint' },
      { label: '平等共決型', variant: 'lavender' },
      { label: '品質體驗型', variant: 'peach' },
    ],
  },
  {
    id: 'chenxi',
    name: '晨曦',
    age: 25,
    city: '台中市',
    categoryLabel: '親密關係與承諾',
    bio: '相信真誠溝通勝過猜心，喜歡一起規劃小旅行。',
    personaId: 'cookie',
    stageTone: 'blue',
    matchScore: 88,
    categories: ['intimacy'],
    tags: [
      { label: '長期承諾型', variant: 'rose' },
      { label: '忠誠共識型', variant: 'lavender' },
      { label: '共享互助型', variant: 'peach' },
    ],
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
 * 03 探索推薦 (Figma node 93:1435)
 * Updated with Huninn display typography, gradient quiz banner with dual personas,
 * solid filter pills, lavender-rose candidate stage with dual badges, and in-card action row.
 */
export function ExplorePage({
  recommendations = DEFAULT_RECOMMENDATIONS,
  unreadInvites = 2,
  onSkip,
  onSendInvite,
}) {
  const navigate = useNavigate();
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [skippedIds, setSkippedIds] = useState([]);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [selectedTag, setSelectedTag] = useState('');
  const [inviteMessage, setInviteMessage] = useState(
    '我也覺得相處保有各自空間很自在～ 你通常會怎麼安排一個人的週末？',
  );

  const visibleCandidates = useMemo(() => {
    return recommendations.filter((item) => {
      if (skippedIds.includes(item.id)) return false;
      if (selectedFilter === 'all') return true;
      return item.categories?.includes(selectedFilter);
    });
  }, [recommendations, skippedIds, selectedFilter]);

  const currentCandidate = visibleCandidates[0] || null;

  const handleSkip = () => {
    if (!currentCandidate) return;
    onSkip?.(currentCandidate);
    setSkippedIds((prev) => [...prev, currentCandidate.id]);
  };

  const handleSendInvite = () => {
    if (!currentCandidate) return;
    setSelectedTag(currentCandidate.tags?.[0]?.label || '');
    setInviteOpen(true);
  };

  const handleConfirmInvite = () => {
    if (!currentCandidate) return;
    setInviteOpen(false);
    if (typeof onSendInvite === 'function') {
      onSendInvite(currentCandidate, { tag: selectedTag, message: inviteMessage.trim() });
    } else {
      navigate('/invites/sent', {
        state: {
          newInvite: {
            id: currentCandidate.id,
            name: currentCandidate.name,
            personaId: currentCandidate.personaId,
            avatarBg: 'bg-aurora',
            meta: `${selectedTag || currentCandidate.tags?.[0]?.label || ''} · 剛剛`,
            status: 'pending',
            statusLabel: '等待回覆',
            message: inviteMessage.trim() || '很高興認識你，想從這個標籤開始聊聊！',
          },
        },
      });
    }
  };

  const handleResetDeck = () => {
    setSkippedIds([]);
    setSelectedFilter('all');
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
      {/* Top Bar: Huninn Brand + Circular Notification Bell (Figma node 98:2518 - 98:2523) */}
      <header className="flex items-center justify-between gap-3 w-full">
        <span className="font-display text-[20px] leading-none text-primary">
          戀愛魔鏡泡泡
        </span>
        <button
          type="button"
          onClick={() => navigate('/invites')}
          aria-label={unreadInvites > 0 ? `通知，${unreadInvites} 則未讀` : '通知'}
          className="relative inline-flex items-center justify-center size-[44px] rounded-full bg-white shadow-card cursor-pointer hover:bg-aurora transition-colors focus-visible:outline-2 focus-visible:outline-primary"
        >
          <Icon name="bell" size={22} />
          {unreadInvites > 0 && (
            <Badge variant="unread" className="absolute top-1 right-1">
              {unreadInvites > 99 ? '99+' : unreadInvites}
            </Badge>
          )}
        </button>
      </header>

      {/* Hero Heading & Subtitle (Figma node 98:2524 - 98:2525) */}
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-[27px] leading-[33.75px] text-ink">
          遇見，剛剛好的同頻。
        </h1>
        <Text variant="body" className="text-muted">
          不急著看外表，先讓價值觀說話。
        </Text>
      </div>

      {/* Gradient Quiz Invitation Banner (Figma node 98:2526 - 98:2546) */}
      <button
        type="button"
        onClick={() => navigate('/quiz')}
        className="relative w-full h-[84px] rounded-[24px] bg-banner-gradient overflow-hidden px-[18px] py-4 text-left flex flex-col justify-center cursor-pointer transition-transform duration-150 hover:scale-[1.01] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <p className="relative z-10 text-[16px] font-bold leading-snug text-white pr-28 truncate">
          你的同頻報告，已經準備好了
        </p>
        <p className="relative z-10 text-sub font-normal text-[#e0e7ff] mt-1 pr-28 truncate">
          5 大價值觀，看看更完整的自己 →
        </p>

        {/* Dual Persona Accents: 18 愛心 + 04 疊疊石 */}
        <div
          aria-hidden="true"
          className="absolute right-[60px] top-[34px] pointer-events-none"
        >
          <PersonaCanvas personaId="heart" size={64} showDefaultOutfit={false} />
        </div>
        <div
          aria-hidden="true"
          className="absolute -right-[14px] top-[4px] pointer-events-none"
        >
          <PersonaCanvas personaId="green-apple" size={96} showDefaultOutfit={false} />
        </div>
      </button>

      {/* Filter Chips Row (Figma node 98:2547 - 98:2552) */}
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
              className={isSelected ? 'h-[34px]' : 'h-[36px]'}
            >
              {option.label}
            </Chip>
          );
        })}
      </div>

      {/* Recommendation Card (Figma node 98:2553 - 98:2586) */}
      <div className="pt-0.5">
        {currentCandidate ? (
          <Card padding="none" className="rounded-[28px] shadow-card-elevated">
            <CardStage
              tone={currentCandidate.stageTone}
              showHalo={false}
              className="rounded-t-[28px]"
              leadingBadge={
                <Badge variant="category">{currentCandidate.categoryLabel}</Badge>
              }
              badge={<Badge variant="primary">契合度 {currentCandidate.matchScore}%</Badge>}
            >
              <PersonaCanvas
                personaId={currentCandidate.personaId}
                size={190}
                showDefaultOutfit={false}
              />
            </CardStage>

            <div className="px-5 pt-4 pb-5 flex flex-col">
              <div className="flex items-baseline gap-3">
                <Heading level="h2">{currentCandidate.name}</Heading>
                <Text variant="sub" className="text-hint">
                  {currentCandidate.age} 歲 · {currentCandidate.city}
                </Text>
              </div>

              <Text variant="body" className="mt-1.5 text-muted leading-[22.5px]">
                {currentCandidate.bio}
              </Text>

              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                {currentCandidate.tags.map((tag) => (
                  <Chip key={tag.label} variant={tag.variant} size="sm">
                    {tag.label}
                  </Chip>
                ))}
              </div>

              {/* In-card Action Row (Figma node 98:2583 - 98:2586) */}
              <div className="mt-4 flex items-center gap-2.5">
                <Button
                  variant="muted"
                  size="pill"
                  aria-label={`略過 ${currentCandidate.name}`}
                  onClick={handleSkip}
                  className="w-[100px] shrink-0"
                >
                  略過
                </Button>
                <Button
                  variant="primary"
                  size="pill"
                  fullWidth
                  onClick={handleSendInvite}
                >
                  送出破冰邀請
                </Button>
              </div>
            </div>
          </Card>
        ) : (
          <Card className="flex flex-col items-center text-center py-10 gap-3 rounded-[28px] shadow-card-elevated">
            <PersonaCanvas personaId="star" size={96} showDefaultOutfit={false} />
            <Heading level="h3">今天的同頻推薦已看完</Heading>
            <Text variant="sub">
              可以切換上方價值觀篩選，或重新瀏覽剛剛略過的人選。
            </Text>
            <Button variant="secondary" size="sm" onClick={handleResetDeck} className="mt-1">
              重新查看推薦
            </Button>
          </Card>
        )}
      </div>

      {/* 04 標籤破冰邀請 BottomSheet (Figma node 93:1563) */}
      {currentCandidate && (
        <BottomSheet
          open={inviteOpen}
          onClose={() => setInviteOpen(false)}
          ariaLabel="標籤破冰邀請"
        >
          <div className="flex items-center gap-3">
            <div className="size-[56px] rounded-[18px] bg-aurora flex items-center justify-center shrink-0">
              <PersonaCanvas
                personaId={currentCandidate.personaId}
                size={46}
                showDefaultOutfit={false}
              />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-[22px] leading-snug text-ink">
                從一個標籤，聊起彼此。
              </h2>
              <Text variant="sub" className="text-hint mt-0.5">
                傳送給 {currentCandidate.name} · 你們的價值觀契合度為 {currentCandidate.matchScore}%
              </Text>
            </div>
          </div>

          <div className="mt-5">
            <p className="text-sub font-bold text-muted">選擇一個你想開啟話題的標籤</p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {currentCandidate.tags.map((tag) => {
                const isSelected = selectedTag === tag.label;
                return (
                  <Chip
                    key={tag.label}
                    variant={isSelected ? 'solid' : tag.variant}
                    size="md"
                    selected={isSelected}
                    onClick={() => setSelectedTag(tag.label)}
                  >
                    {tag.label}
                    {isSelected ? ' ✓' : ''}
                  </Chip>
                );
              })}
            </div>
          </div>

          <div className="mt-5">
            <p className="text-sub font-bold text-muted">
              針對「{selectedTag || currentCandidate.tags[0]?.label}」的真誠開場
            </p>
            <textarea
              rows={4}
              maxLength={100}
              value={inviteMessage}
              onChange={(e) => setInviteMessage(e.target.value)}
              placeholder="寫下你想聊的話題或感想..."
              className="mt-2 w-full rounded-[20px] bg-aurora/60 border border-[#a5b4fc] px-4 py-3.5 text-body text-ink placeholder:text-hint resize-none focus:outline-2 focus:outline-primary"
            />
            <div className="mt-1 flex items-center justify-between">
              <Text variant="caption" className="text-hint">
                對方同意後，才會開啟你們的私密聊天室。
              </Text>
              <Text variant="caption" className="text-hint tabular-nums">
                {inviteMessage.length} / 100
              </Text>
            </div>
          </div>

          <div className="mt-6">
            <Button variant="cta" fullWidth onClick={handleConfirmInvite}>
              送出破冰邀請
            </Button>
          </div>
        </BottomSheet>
      )}
    </SafeAreaLayout>
  );
}

export default ExplorePage;
