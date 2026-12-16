import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAchievements } from '../hooks/useAchievements';
import { useAuth } from '../hooks/useAuth';
import { useCoinLedger } from '../hooks/useCoinLedger';
import { useMe } from '../hooks/useMe';
import { useUnlockedPersonas } from '../hooks/useUnlockedPersonas';
import {
  BottomSheet,
  Button,
  Card,
  Character,
  FloatingDock,
  Icon,
  PERSONAS,
  PersonaCanvas,
  SafeAreaLayout,
  Text,
} from '../design-system';

const BADGE_BG_BY_VARIANT = {
  rose: 'bg-rose/70',
  blue: 'bg-blue/70',
  peach: 'bg-peach/80',
  mint: 'bg-mint/70',
  lavender: 'bg-lavender/80',
};

const DOCK_ROUTES = {
  quiz: '/quiz',
  chat: '/chat',
  explore: '/explore',
  wardrobe: '/wardrobe',
  profile: '/profile',
};

function formatLedgerTime(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const mi = String(d.getMinutes()).padStart(2, '0');
  return `${mm}/${dd} ${hh}:${mi}`;
}

/**
 * 14 個人與成就 (Figma node 93:3023)
 */
export function ProfilePage() {
  const navigate = useNavigate();
  const { email, logout } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);
  const [ledgerOpen, setLedgerOpen] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [selectingPrimary, setSelectingPrimary] = useState(false);
  const [toast, setToast] = useState('');
  const {
    status: meStatus,
    user,
    coins,
    primaryPersonaTagId,
    primaryPersonaId,
    primaryOutfit,
    error: meError,
    reload: reloadMe,
    setPrimaryPersona,
  } = useMe();
  const {
    status: ledgerStatus,
    entries: ledgerEntries,
    error: ledgerError,
    reload: reloadLedger,
  } = useCoinLedger(20);
  const {
    status: achStatus,
    achievements,
    error: achError,
    reload: reloadAch,
  } = useAchievements();
  const {
    status: personaStatus,
    unlockedTags,
    error: personaError,
    reload: reloadPersonas,
  } = useUnlockedPersonas();

  const totalPersonas = PERSONAS.length;
  const unlockedCount = unlockedTags.length;

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? '' : curr));
    }, 2600);
  };

  const handleSelectPrimary = async (tag) => {
    if (selectingPrimary) return;
    if (tag.id === primaryPersonaTagId) {
      setPickerOpen(false);
      return;
    }
    setSelectingPrimary(true);
    try {
      await setPrimaryPersona(tag.id);
      setPickerOpen(false);
      showToast(`已將 ${tag.name} 設為代表角色`);
    } catch (err) {
      showToast(err?.message || '更換代表角色失敗');
    } finally {
      setSelectingPrimary(false);
    }
  };

  // 防呆：若個人資料尚未填完（沒有暱稱），導回建立個人檔案頁
  useEffect(() => {
    if (meStatus === 'ready' && !user?.name?.trim()) {
      navigate('/create-profile', { replace: true });
    }
  }, [meStatus, user, navigate]);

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
      {toast && (
        <div
          role="status"
          className="fixed top-5 left-1/2 -translate-x-1/2 z-50 max-w-[360px] w-[calc(100%-32px)] rounded-pill bg-[#111827]/95 text-white px-5 py-2.5 shadow-xl text-center text-sub font-bold"
        >
          {toast}
        </div>
      )}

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
      {meStatus === 'error' ? (
        <Card padding="md" className="rounded-[24px] shadow-card flex flex-col items-center gap-3">
          <p className="text-sub text-muted">{meError || '載入個人資料失敗'}</p>
          <Button variant="secondary" size="sm" onClick={() => reloadMe()}>
            重新載入
          </Button>
        </Card>
      ) : (
        <div
          className="rounded-[24px] p-5 flex items-center gap-4"
          style={{
            backgroundImage: 'linear-gradient(135deg, #dcfce7 0%, #eef2ff 55%, #ede9fe 100%)',
          }}
        >
          {personaStatus === 'loading' || meStatus === 'loading' ? (
            <div
              aria-label="載入角色中"
              className="size-[88px] rounded-[24px] bg-white/75 animate-pulse shrink-0"
            />
          ) : primaryPersonaId ? (
            <div className="flex flex-col items-center gap-1.5 shrink-0">
              <Character id={primaryPersonaId} outfit={primaryOutfit} size={88} />
              {unlockedTags.length > 1 && (
                <button
                  type="button"
                  onClick={() => setPickerOpen(true)}
                  className="h-[24px] px-2.5 rounded-pill bg-white/90 text-primary text-caption font-bold shadow-card hover:bg-white transition-colors cursor-pointer"
                >
                  更換
                </button>
              )}
            </div>
          ) : (
            <div
              aria-label="尚未解鎖角色"
              className="size-[88px] rounded-[24px] bg-white/80 border-2 border-dashed border-primary/25 flex items-center justify-center shrink-0"
            >
              <span className="font-display text-[34px] text-primary/60 leading-none">?</span>
            </div>
          )}
          <div className="min-w-0 flex-1">
            <h2 className="text-[22px] font-bold text-ink leading-tight">
              {user?.name || (meStatus === 'loading' ? '載入中…' : '小沐')}
            </h2>
            <p className="text-sub text-muted mt-0.5">
              {[user?.age != null ? `${user.age} 歲` : null, user?.city]
                .filter(Boolean)
                .join(' · ') || '—'}
            </p>
            {email && (
              <p className="text-caption text-hint mt-0.5 truncate">{email}</p>
            )}
            <p className="text-sub text-muted mt-2 leading-snug">
              {user?.bio || '這裡還沒有被記錄ㄛ'}
            </p>
          </div>
        </div>
      )}

      {/* My Persona Badges Card */}
      <Card padding="md" className="rounded-[24px] shadow-card flex flex-col gap-3.5">
        <div className="flex items-center justify-between">
          <p className="text-[16px] font-bold text-ink">我的角色徽章</p>
          <button
            type="button"
            onClick={() => navigate('/personas')}
            className="text-sub font-bold text-primary hover:underline cursor-pointer"
          >
            {personaStatus === 'loading' ? '…' : `${unlockedCount} / ${totalPersonas}`} 查看圖鑑 →
          </button>
        </div>

        {personaStatus === 'loading' ? (
          <div className="grid grid-cols-5 gap-2">
            {Array.from({ length: 5 }).map((_, idx) => (
              <div key={idx} className="w-full aspect-square rounded-[16px] bg-aurora animate-pulse" />
            ))}
          </div>
        ) : personaStatus === 'error' ? (
          <div className="py-3 flex flex-col items-center gap-2">
            <p className="text-sub text-muted">{personaError || '載入角色徽章失敗'}</p>
            <Button variant="secondary" size="sm" onClick={() => reloadPersonas()}>
              重新載入
            </Button>
          </div>
        ) : unlockedTags.length === 0 ? (
          <div className="py-3 text-center flex flex-col items-center gap-2">
            <p className="text-sub text-muted">完成價值觀測驗即可收集你的專屬角色徽章</p>
            <Button variant="secondary" size="sm" onClick={() => navigate('/quiz')}>
              前往做測驗
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-5 gap-2">
            {unlockedTags.slice(0, 5).map((tag) => {
              const shortLabel = tag.name.replace(/型$/, '').slice(-2);
              const bgClass = BADGE_BG_BY_VARIANT[tag.variant] || 'bg-aurora';
              return (
                <button
                  key={tag.id}
                  type="button"
                  onClick={() => navigate('/personas')}
                  className="flex flex-col items-center gap-1.5 cursor-pointer group"
                >
                  <div
                    className={[
                      'w-full aspect-square rounded-[16px] flex items-center justify-center transition-transform group-hover:scale-105',
                      bgClass,
                    ].join(' ')}
                  >
                    <PersonaCanvas personaId={tag.personaId} size={42} showDefaultOutfit={false} />
                  </div>
                  <span className="text-caption font-medium text-muted">{shortLabel}</span>
                </button>
              );
            })}
          </div>
        )}
      </Card>

      {/* Bubble Coins Banner (click to expand coin ledger) */}
      <div className="flex flex-col gap-2">
        <button
          type="button"
          onClick={() => setLedgerOpen((v) => !v)}
          aria-expanded={ledgerOpen}
          className="w-full h-[58px] rounded-[20px] bg-[#fef3c7] px-5 flex items-center justify-between hover:brightness-95 transition cursor-pointer"
        >
          <span className="text-[16px] font-bold text-[#92400e] tabular-nums">
            ◉ {meStatus === 'loading' ? '…' : coins} 泡泡幣
          </span>
          <span className="text-sub font-bold text-[#92400e]">
            {ledgerOpen ? '收合紀錄 ▲' : '泡泡幣紀錄 ▼'}
          </span>
        </button>

        {ledgerOpen && (
          <Card padding="md" className="rounded-[24px] shadow-card flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <p className="text-[15px] font-bold text-ink">最近泡泡幣紀錄</p>
              <button
                type="button"
                onClick={() => navigate('/shop')}
                className="text-sub font-bold text-primary hover:underline cursor-pointer"
              >
                逛逛造型商店 →
              </button>
            </div>

            {ledgerStatus === 'loading' ? (
              <div className="flex flex-col gap-2 py-1">
                {Array.from({ length: 3 }).map((_, idx) => (
                  <div key={idx} className="h-[36px] rounded-[10px] bg-aurora animate-pulse" />
                ))}
              </div>
            ) : ledgerStatus === 'error' ? (
              <div className="py-2 flex flex-col items-center gap-2">
                <p className="text-sub text-muted">{ledgerError || '載入紀錄失敗'}</p>
                <Button variant="secondary" size="sm" onClick={() => reloadLedger()}>
                  重新載入
                </Button>
              </div>
            ) : ledgerEntries.length === 0 ? (
              <p className="text-sub text-muted py-2 text-center">
                目前還沒有泡泡幣紀錄，完成測驗或配對就能獲得喔！
              </p>
            ) : (
              <div className="divide-y divide-line/70 max-h-[280px] overflow-y-auto pr-1">
                {ledgerEntries.map((entry) => {
                  const isPositive = entry.amount >= 0;
                  return (
                    <div
                      key={entry.id}
                      className="py-2.5 first:pt-0.5 last:pb-0 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sub font-bold text-ink truncate">{entry.reason}</p>
                        <Text variant="caption" className="text-hint tabular-nums">
                          {formatLedgerTime(entry.time)}
                        </Text>
                      </div>
                      <span
                        className={[
                          'text-sub font-bold tabular-nums shrink-0',
                          isPositive ? 'text-teal' : 'text-[#b45309]',
                        ].join(' ')}
                      >
                        {isPositive ? `+${entry.amount}` : entry.amount}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        )}
      </div>

      {/* Achievements Card */}
      <Card padding="md" className="rounded-[24px] shadow-card flex flex-col gap-3">
        <p className="text-[16px] font-bold text-ink">小小成就，大大靠近</p>

        {achStatus === 'loading' ? (
          <div className="flex flex-col gap-3 py-1">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div key={idx} className="h-[44px] rounded-[12px] bg-aurora animate-pulse" />
            ))}
          </div>
        ) : achStatus === 'error' ? (
          <div className="py-3 flex flex-col items-center gap-2">
            <p className="text-sub text-muted">{achError || '載入成就失敗'}</p>
            <Button variant="secondary" size="sm" onClick={() => reloadAch()}>
              重新載入
            </Button>
          </div>
        ) : achievements.length === 0 ? (
          <p className="text-sub text-muted py-2">目前還沒有成就任務</p>
        ) : (
          <div className="divide-y divide-line/70">
            {achievements.map((item) => (
              <div
                key={item.id}
                className="py-3 first:pt-1 last:pb-0 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={[
                      'size-[30px] rounded-full inline-flex items-center justify-center shrink-0',
                      item.earned ? 'bg-teal text-white' : 'bg-line text-white',
                    ].join(' ')}
                  >
                    <Icon name="check" size={14} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-body font-bold text-ink truncate">{item.name}</p>
                    <Text variant="caption" className="text-hint tabular-nums">
                      {item.progress} · +{item.rewardCoins} 泡泡幣
                    </Text>
                  </div>
                </div>

                {item.earned ? (
                  <span className="text-sub font-medium text-teal shrink-0">已達成</span>
                ) : (
                  <span className="text-sub font-medium text-hint tabular-nums shrink-0">
                    {item.progress}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Logout Button */}
      <div className="pt-1 pb-2">
        <Button
          variant="muted"
          fullWidth
          loading={loggingOut}
          onClick={async () => {
            if (loggingOut) return;
            setLoggingOut(true);
            try {
              await logout();
              navigate('/login', { replace: true });
            } finally {
              setLoggingOut(false);
            }
          }}
        >
          登出
        </Button>
      </div>
      {/* Primary Persona Picker BottomSheet */}
      <BottomSheet
        open={pickerOpen}
        onClose={() => {
          if (!selectingPrimary) setPickerOpen(false);
        }}
        title="選擇代表角色"
        subtitle="代表角色會帶著它在更衣室的穿搭，顯示在個人頁、探索頁與聊天室中"
      >
        <div className="flex flex-col gap-2.5 pt-1">
          {unlockedTags.map((tag) => {
            const isCurrent = tag.id === primaryPersonaTagId;
            return (
              <button
                key={tag.id}
                type="button"
                disabled={selectingPrimary}
                onClick={() => handleSelectPrimary(tag)}
                className={[
                  'w-full rounded-[20px] bg-white p-3 flex items-center justify-between gap-3 transition-all cursor-pointer disabled:opacity-60',
                  isCurrent
                    ? 'border-2 border-primary shadow-card'
                    : 'border-2 border-white hover:border-line',
                ].join(' ')}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="size-[60px] rounded-[16px] bg-aurora/70 flex items-center justify-center shrink-0">
                    <Character id={tag.personaId} outfit={tag.outfit} size={52} />
                  </div>
                  <div className="text-left min-w-0">
                    <p className="text-body font-bold text-ink truncate">{tag.name}</p>
                    <p className="text-caption text-muted truncate">{tag.tagline || tag.description}</p>
                  </div>
                </div>
                {isCurrent && (
                  <span className="inline-flex items-center gap-1 h-[26px] px-2.5 rounded-pill bg-[#fef3c7] text-[#92400e] text-caption font-bold shrink-0">
                    ⭐ 代表角色
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </BottomSheet>
    </SafeAreaLayout>
  );
}

export default ProfilePage;
