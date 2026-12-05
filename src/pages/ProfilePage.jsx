import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Card,
  FloatingDock,
  Heading,
  Icon,
  PersonaAvatar,
  PersonaCanvas,
  SafeAreaLayout,
  Text,
} from '../design-system';

const MY_BADGES = [
  { id: 'green-apple', shortLabel: '成長', bg: 'bg-mint' },
  { id: 'octopus', shortLabel: '共決', bg: 'bg-lavender' },
  { id: 'peach', shortLabel: '互助', bg: 'bg-peach' },
  { id: 'capybara', shortLabel: '家庭', bg: 'bg-blue' },
  { id: 'crescent-moon', shortLabel: '界線', bg: 'bg-lavender' },
];

const INITIAL_ACHIEVEMENTS = [
  {
    id: 'first-quiz',
    title: '完成第一份價值觀測驗',
    progress: '1 / 1',
    reward: 50,
    claimed: true,
  },
  {
    id: 'first-invite',
    title: '送出第一則破冰邀請',
    progress: '1 / 1',
    reward: 30,
    claimed: false,
  },
  {
    id: 'first-chat',
    title: '解鎖第一個聊天室',
    progress: '1 / 1',
    reward: 50,
    claimed: false,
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
 * 14 個人與成就 (Figma node 65:2451)
 */
export function ProfilePage({ initialCoins = 280 }) {
  const navigate = useNavigate();
  const [coins, setCoins] = useState(initialCoins);
  const [achievements, setAchievements] = useState(INITIAL_ACHIEVEMENTS);

  const savedProfile = (() => {
    try {
      const raw = sessionStorage.getItem('loveBubbleProfile');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  })();

  const displayName = savedProfile?.nickname || '小沐';
  const displayRegion = savedProfile?.region || '台北市';
  const displayBio =
    savedProfile?.bio || '喜歡散步、熱拿鐵，\n還有慢慢認識一個人。';

  const handleClaim = (achievement) => {
    if (achievement.claimed) return;
    setCoins((prev) => prev + achievement.reward);
    setAchievements((prev) =>
      prev.map((item) =>
        item.id === achievement.id ? { ...item, claimed: true } : item,
      ),
    );
  };

  return (
    <SafeAreaLayout
      contentClassName="pt-3 sm:safe-area-top gap-4"
      footer={
        <FloatingDock
          activeTab="profile"
          onSelect={(tabId) => navigate(DOCK_ROUTES[tabId] || '/explore')}
        />
      }
    >
      {/* Header Row */}
      <div className="flex items-center justify-between gap-2">
        <Heading level="h2" className="text-[25px]">
          我的泡泡宇宙
        </Heading>
        <button
          type="button"
          onClick={() => navigate('/create-profile')}
          className="text-sub font-normal text-primary hover:underline cursor-pointer whitespace-nowrap"
        >
          編輯個人資料
        </button>
      </div>

      {/* User Profile Summary Card */}
      <Card padding="md" className="flex items-center gap-4">
        <PersonaAvatar personaId="green-apple" tone="mint" size={96} />
        <div className="min-w-0 flex-1 flex flex-col gap-1">
          <Heading level="h2">{displayName}</Heading>
          <Text variant="label">23 歲 &nbsp;·&nbsp; {displayRegion}</Text>
          <Text variant="sub" className="pt-1 whitespace-pre-line">
            {displayBio}
          </Text>
        </div>
      </Card>

      {/* Character Badges */}
      <div className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between">
          <Text variant="bodyBold">我的角色徽章</Text>
          <button
            type="button"
            onClick={() => navigate('/personas')}
            className="text-caption font-bold text-primary hover:underline cursor-pointer"
          >
            5 / 20 查看圖鑑 →
          </button>
        </div>

        <div className="grid grid-cols-5 gap-2">
          {MY_BADGES.map((badge) => (
            <button
              key={badge.id}
              type="button"
              onClick={() => navigate('/personas')}
              className={[
                'rounded-input py-2 px-1 flex flex-col items-center gap-0.5 cursor-pointer transition-transform hover:scale-[1.03]',
                badge.bg,
              ].join(' ')}
            >
              <PersonaCanvas personaId={badge.id} size={46} />
              <span className="text-micro font-normal text-muted">{badge.shortLabel}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Bubble Coins Balance Bar */}
      <div className="bg-aurora rounded-card px-4 py-3.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <Icon name="coin" size={36} />
          <span className="text-h2 font-bold text-ink tabular-nums">{coins}</span>
          <span className="text-label text-muted">泡泡幣</span>
        </div>
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="h-[34px] px-4 rounded-pill bg-white text-caption font-bold text-primary shadow-card hover:bg-lavender/50 transition-colors cursor-pointer whitespace-nowrap"
        >
          逛逛造型商店 →
        </button>
      </div>

      {/* Achievements */}
      <div className="flex flex-col gap-2.5 pb-2">
        <Heading level="h3">小小成就，大大靠近</Heading>

        {achievements.map((item) => (
          <Card
            key={item.id}
            padding="sm"
            className="flex items-center justify-between gap-3 rounded-button"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span
                className={[
                  'size-8 rounded-pill inline-flex items-center justify-center shrink-0',
                  item.claimed ? 'bg-mint text-teal' : 'bg-aurora text-primary',
                ].join(' ')}
              >
                <Icon name="check" size={16} />
              </span>
              <div className="min-w-0">
                <p className="text-sub font-bold text-ink truncate">{item.title}</p>
                <p className="text-caption text-hint">
                  {item.progress} · +{item.reward} 泡泡幣
                </p>
              </div>
            </div>

            {item.claimed ? (
              <span className="inline-flex items-center justify-center h-[32px] px-4 rounded-pill bg-canvas text-caption font-bold text-hint shrink-0">
                已領取
              </span>
            ) : (
              <button
                type="button"
                onClick={() => handleClaim(item)}
                className="inline-flex items-center justify-center h-[32px] px-5 rounded-pill bg-primary text-caption font-bold text-white hover:bg-primary-hover transition-colors cursor-pointer shrink-0"
              >
                領取
              </button>
            )}
          </Card>
        ))}
      </div>
    </SafeAreaLayout>
  );
}

export default ProfilePage;
