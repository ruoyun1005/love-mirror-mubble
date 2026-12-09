import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Card,
  Character,
  FloatingDock,
  Icon,
  PersonaCanvas,
  SafeAreaLayout,
  Text,
} from '../design-system';

const BADGES = [
  { id: 'green-apple', label: '成長', bg: 'bg-rose/70' },
  { id: 'octopus', label: '共決', bg: 'bg-blue/70' },
  { id: 'peach', label: '互助', bg: 'bg-peach/80' },
  { id: 'capybara', label: '家庭', bg: 'bg-mint/70' },
  { id: 'crescent-moon', label: '界線', bg: 'bg-lavender/80' },
];

const INITIAL_ACHIEVEMENTS = [
  {
    id: 'a1',
    title: '完成第一份價值觀測驗',
    progress: '1 / 1',
    reward: 50,
    status: 'claimed',
  },
  {
    id: 'a2',
    title: '送出第一則破冰邀請',
    progress: '1 / 1',
    reward: 30,
    status: 'claimable',
  },
  {
    id: 'a3',
    title: '解鎖第一個聊天室',
    progress: '0 / 1',
    reward: 40,
    status: 'locked',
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
 * 14 個人與成就 (Figma node 93:3023)
 */
export function ProfilePage() {
  const navigate = useNavigate();
  const [coins, setCoins] = useState(280);
  const [achievements, setAchievements] = useState(INITIAL_ACHIEVEMENTS);
  const [savedOutfit] = useState(() => {
    try {
      const raw = localStorage.getItem('loveBubbleOutfits');
      if (raw) return JSON.parse(raw)?.pebbles || null;
    } catch {
      // ignore storage errors
    }
    return null;
  });

  const handleClaim = (id) => {
    const target = achievements.find((a) => a.id === id);
    if (!target || target.status !== 'claimable') return;
    setCoins((prev) => prev + target.reward);
    setAchievements((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: 'claimed' } : a)),
    );
  };

  return (
    <SafeAreaLayout
      contentClassName="pt-4 sm:safe-area-top gap-4"
      footer={
        <FloatingDock
          activeTab="profile"
          onSelect={(tabId) => navigate(DOCK_ROUTES[tabId] || '/explore')}
        />
      }
    >
      {/* Header */}
      <header className="flex items-center justify-between gap-2 w-full">
        <h1 className="font-display text-[29px] leading-tight text-ink">我的泡泡宇宙</h1>
        <button
          type="button"
          onClick={() => navigate('/create-profile')}
          className="h-[34px] px-4 rounded-pill bg-aurora text-primary text-sub font-bold hover:bg-lavender transition-colors cursor-pointer whitespace-nowrap"
        >
          編輯個人資料
        </button>
      </header>

      {/* Mint-to-Lavender Profile Hero Card */}
      <div
        className="rounded-[24px] p-5 flex items-center gap-4"
        style={{
          backgroundImage: 'linear-gradient(135deg, #dcfce7 0%, #eef2ff 55%, #ede9fe 100%)',
        }}
      >
        <Character id="pebbles" outfit={savedOutfit} size={88} />
        <div className="min-w-0 flex-1">
          <h2 className="text-[22px] font-bold text-ink leading-tight">小沐</h2>
          <p className="text-sub text-muted mt-0.5">23 歲 · 台北市</p>
          <p className="text-sub text-muted mt-2 leading-snug">
            喜歡散步、熱拿鐵，還有慢慢認識一個人。
          </p>
        </div>
      </div>

      {/* My Persona Badges Card */}
      <Card padding="md" className="rounded-[24px] shadow-card flex flex-col gap-3.5">
        <div className="flex items-center justify-between">
          <p className="text-[16px] font-bold text-ink">我的角色徽章</p>
          <button
            type="button"
            onClick={() => navigate('/personas')}
            className="text-sub font-bold text-primary hover:underline cursor-pointer"
          >
            5 / 20 查看圖鑑 →
          </button>
        </div>

        <div className="grid grid-cols-5 gap-2">
          {BADGES.map((badge) => (
            <button
              key={badge.id}
              type="button"
              onClick={() => navigate('/personas')}
              className="flex flex-col items-center gap-1.5 cursor-pointer group"
            >
              <div
                className={[
                  'w-full aspect-square rounded-[16px] flex items-center justify-center transition-transform group-hover:scale-105',
                  badge.bg,
                ].join(' ')}
              >
                <PersonaCanvas personaId={badge.id} size={42} showDefaultOutfit={false} />
              </div>
              <span className="text-caption font-medium text-muted">{badge.label}</span>
            </button>
          ))}
        </div>
      </Card>

      {/* Bubble Coins Banner */}
      <button
        type="button"
        onClick={() => navigate('/shop')}
        className="w-full h-[58px] rounded-[20px] bg-[#fef3c7] px-5 flex items-center justify-between hover:brightness-95 transition cursor-pointer"
      >
        <span className="text-[16px] font-bold text-[#92400e] tabular-nums">
          ◉ {coins} 泡泡幣
        </span>
        <span className="text-sub font-bold text-[#92400e]">逛逛造型商店 →</span>
      </button>

      {/* Achievements Card */}
      <Card padding="md" className="rounded-[24px] shadow-card flex flex-col gap-3">
        <p className="text-[16px] font-bold text-ink">小小成就，大大靠近</p>

        <div className="divide-y divide-line/70">
          {achievements.map((item) => {
            const isDone = item.status === 'claimed' || item.status === 'claimable';
            return (
              <div
                key={item.id}
                className="py-3 first:pt-1 last:pb-0 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={[
                      'size-[30px] rounded-full inline-flex items-center justify-center shrink-0',
                      isDone ? 'bg-teal text-white' : 'bg-line text-white',
                    ].join(' ')}
                  >
                    <Icon name="check" size={14} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-body font-bold text-ink truncate">{item.title}</p>
                    <Text variant="caption" className="text-hint tabular-nums">
                      {item.progress} · +{item.reward} 泡泡幣
                    </Text>
                  </div>
                </div>

                {item.status === 'claimed' && (
                  <span className="text-sub font-medium text-hint shrink-0">已領取</span>
                )}
                {item.status === 'claimable' && (
                  <button
                    type="button"
                    onClick={() => handleClaim(item.id)}
                    className="h-[30px] px-4 rounded-pill bg-primary text-white text-sub font-bold hover:bg-primary-hover transition-colors cursor-pointer shrink-0"
                  >
                    領取
                  </button>
                )}
                {item.status === 'locked' && (
                  <span className="text-sub font-medium text-hint tabular-nums shrink-0">
                    {item.progress}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </Card>
    </SafeAreaLayout>
  );
}

export default ProfilePage;
