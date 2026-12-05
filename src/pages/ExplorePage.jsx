import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Badge,
  BannerCard,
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
  TopBar,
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
    bio: '喜歡一起散步，也珍惜各自發呆的時間。',
    personaId: 'crescent-moon',
    stageTone: 'lavender',
    matchScore: 94,
    categories: ['high-match', 'intimacy'],
    tags: [
      { label: '隱私界線型', variant: 'lavender' },
      { label: '共享互助型', variant: 'peach' },
      { label: '長期承諾型', variant: 'blue' },
    ],
  },
  {
    id: 'xiaomu',
    name: '小沐',
    age: 24,
    city: '新北市',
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
    bio: '相信真誠溝通勝過猜心，喜歡一起規劃小旅行。',
    personaId: 'cookie',
    stageTone: 'blue',
    matchScore: 88,
    categories: ['intimacy'],
    tags: [
      { label: '長期承諾型', variant: 'blue' },
      { label: '忠誠共識型', variant: 'rose' },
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
 * 03 探索推薦 (Figma node 65:863)
 * Uses existing Design System components: SafeAreaLayout, TopBar, BannerCard, Chip, Card,
 * CardStage, Badge, PersonaCanvas, Button, Icon, FloatingDock.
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
  const [showFilterHint, setShowFilterHint] = useState(false);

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
    if (typeof onSendInvite === 'function') {
      onSendInvite(currentCandidate);
    } else {
      navigate(`/invite/${currentCandidate.id}`, {
        state: { candidate: currentCandidate },
      });
    }
  };

  const handleResetDeck = () => {
    setSkippedIds([]);
    setSelectedFilter('all');
  };

  return (
    <SafeAreaLayout
      contentClassName="pt-3 sm:safe-area-top gap-2"
      footer={
        <FloatingDock
          activeTab="explore"
          onSelect={(tabId) => navigate(DOCK_ROUTES[tabId] || '/explore')}
        />
      }
    >
      {/* Top Bar: Brand + Unread Bell + Filter (Figma node 65:878 - 65:896) */}
      <TopBar
        title="戀愛魔鏡泡泡"
        unreadCount={unreadInvites}
        onNotificationClick={() => navigate('/invites')}
        rightActions={
          <button
            type="button"
            onClick={() => setShowFilterHint((prev) => !prev)}
            aria-label="篩選推薦條件"
            aria-expanded={showFilterHint}
            className={[
              'inline-flex items-center justify-center size-8 rounded-pill transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-primary',
              showFilterHint ? 'bg-aurora text-primary' : 'text-ink hover:bg-aurora',
            ].join(' ')}
          >
            <Icon name="filter" size={24} />
          </button>
        }
      />

      {/* Hero Heading & Subtitle (Figma node 65:897 - 65:902) */}
      <div className="pt-2.5 flex flex-col gap-1">
        <Heading level="h2" className="text-[25px] leading-[1.45]">
          遇見，剛剛好的同頻。
        </Heading>
        <Text variant="sub">不急著看外表，先讓價值觀說話。</Text>
      </div>

      {/* Quiz Invitation Banner (Figma node 65:903 - 65:914) */}
      <div className="pt-2">
        <BannerCard
          onClick={() => navigate('/quiz')}
          leading={<PersonaCanvas personaId="star" size={60} />}
        >
          <p className="text-sub font-bold text-ink truncate">
            你的同頻報告，已經準備好了
          </p>
          <p className="text-caption font-normal text-primary mt-0.5 truncate">
            5 大價值觀，看看更完整的自己 →
          </p>
        </BannerCard>
      </div>

      {/* Filter Chips Row (Figma node 65:915 - 65:925) */}
      <div
        role="tablist"
        aria-label="推薦篩選條件"
        className="pt-1.5 flex items-center gap-2 overflow-x-auto no-scrollbar -mx-6 px-6"
      >
        {FILTER_OPTIONS.map((option) => (
          <Chip
            key={option.id}
            size="sm"
            selected={selectedFilter === option.id}
            onClick={() => setSelectedFilter(option.id)}
          >
            {option.label}
          </Chip>
        ))}
      </div>

      {showFilterHint && (
        <div className="flex items-center justify-between gap-2 bg-white border border-line rounded-input px-3.5 py-2">
          <Text variant="caption" className="text-muted">
            目前符合條件：{visibleCandidates.length} 位同頻人選
          </Text>
          {skippedIds.length > 0 && (
            <button
              type="button"
              onClick={handleResetDeck}
              className="text-caption font-bold text-primary cursor-pointer hover:underline"
            >
              重設略過
            </button>
          )}
        </div>
      )}

      {/* Recommendation Card (Figma node 65:926 - 65:955) */}
      <div className="pt-1.5">
        {currentCandidate ? (
          <Card padding="none">
            <CardStage
              tone={currentCandidate.stageTone}
              badge={<Badge variant="match">契合度 {currentCandidate.matchScore}%</Badge>}
            >
              <PersonaCanvas personaId={currentCandidate.personaId} size={192} />
            </CardStage>

            <div className="px-5 pt-4 pb-6 flex flex-col gap-2">
              <div className="flex items-baseline gap-4">
                <Heading level="h2">{currentCandidate.name}</Heading>
                <Text variant="label">
                  {currentCandidate.age} 歲 &nbsp;·&nbsp; {currentCandidate.city}
                </Text>
              </div>

              <Text variant="sub">{currentCandidate.bio}</Text>

              <div className="pt-2.5 flex flex-wrap items-center gap-2">
                {currentCandidate.tags.map((tag) => (
                  <Chip
                    key={tag.label}
                    variant={tag.variant}
                    size="sm"
                    className="flex-1 min-w-[88px]"
                  >
                    {tag.label}
                  </Chip>
                ))}
              </div>
            </div>
          </Card>
        ) : (
          <Card className="flex flex-col items-center text-center py-10 gap-3">
            <PersonaCanvas personaId="star" size={96} />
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

      {/* Bottom Action Row: Skip + Icebreaker CTA (Figma node 65:956 - 65:963) */}
      {currentCandidate && (
        <div className="pt-2 flex items-center gap-3">
          <Button
            variant="icon"
            aria-label={`略過 ${currentCandidate.name}`}
            onClick={handleSkip}
            className="shrink-0"
          >
            <Icon name="close" size={22} />
          </Button>
          <Button variant="primary" fullWidth onClick={handleSendInvite}>
            針對標籤發送破冰邀請 ✦
          </Button>
        </div>
      )}
    </SafeAreaLayout>
  );
}

export default ExplorePage;
