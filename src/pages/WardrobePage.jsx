import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PurchaseConfirmModal } from '../components/PurchaseConfirmModal';
import { useMe } from '../hooks/useMe';
import { useShop } from '../hooks/useShop';
import { useUnlockedPersonas } from '../hooks/useUnlockedPersonas';
import { useWardrobe } from '../hooks/useWardrobe';
import {
  Button,
  CATALOG_ITEMS,
  Card,
  Character,
  FloatingDock,
  Heading,
  Icon,
  PersonaCanvas,
  SafeAreaLayout,
  Text,
  WARDROBE_CATEGORIES,
  getPersonaById,
} from '../design-system';

const DOCK_ROUTES = {
  quiz: '/quiz',
  chat: '/chat',
  explore: '/explore',
  wardrobe: '/wardrobe',
  profile: '/profile',
};

function AccessoryThumb({ item }) {
  if (item.layers) {
    return (
      <div className="relative h-[44px] w-[64px]">
        {item.layers.map((layer, idx) => (
          <div
            key={idx}
            className="absolute flex items-center justify-center"
            style={{ inset: layer.inset }}
          >
            <img
              src={layer.src}
              alt=""
              className="block size-full max-w-none object-contain"
              style={layer.rotate ? { transform: `rotate(${layer.rotate}deg)` } : undefined}
            />
          </div>
        ))}
      </div>
    );
  }

  return (
    <img
      src={item.src}
      alt={item.name}
      className="h-[44px] w-auto max-w-[72px] object-contain"
      style={item.artRotate ? { transform: `rotate(${item.artRotate}deg)` } : undefined}
    />
  );
}

/**
 * 12 魔法更衣室 (Figma node 93:2643 & 136:4331 anchors.json)
 */
export function WardrobePage() {
  const navigate = useNavigate();
  const {
    status: meStatus,
    coins,
    primaryPersonaTagId,
    setPrimaryPersona,
  } = useMe();
  const { buyItem, buyingId } = useShop();
  const {
    status: personaStatus,
    unlockedTags,
    error: personaError,
    reload: reloadPersonas,
  } = useUnlockedPersonas();

  const [selectedTagId, setSelectedTagId] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('全部');
  const [confirmItem, setConfirmItem] = useState(null);
  const [settingPrimary, setSettingPrimary] = useState(false);
  const [toast, setToast] = useState('');

  // 預設顯示目前選擇的、或是代表角色、或是最近解鎖的人格
  const activeTag = useMemo(() => {
    if (unlockedTags.length === 0) return null;
    if (selectedTagId) {
      const found = unlockedTags.find((t) => t.id === selectedTagId);
      if (found) return found;
    }
    if (primaryPersonaTagId) {
      const found = unlockedTags.find((t) => t.id === primaryPersonaTagId);
      if (found) return found;
    }
    return unlockedTags[0];
  }, [unlockedTags, selectedTagId, primaryPersonaTagId]);

  const {
    status: wardrobeStatus,
    ownedIds,
    outfit: displayOutfit,
    error: wardrobeError,
    savingSlot,
    reload,
    equip,
    unequip,
  } = useWardrobe(activeTag?.id || null);

  const persona = activeTag ? getPersonaById(activeTag.personaId) : null;
  const ownedSet = useMemo(() => new Set(ownedIds), [ownedIds]);
  const isCurrentPrimary = Boolean(activeTag && activeTag.id === primaryPersonaTagId);

  const filteredItems = useMemo(() => {
    const base =
      selectedCategory === '全部'
        ? CATALOG_ITEMS
        : CATALOG_ITEMS.filter((item) => item.category === selectedCategory);
    // 已擁有的配件一律排在前面（分類篩選後亦同）
    return [...base].sort((a, b) => Number(ownedSet.has(b.id)) - Number(ownedSet.has(a.id)));
  }, [selectedCategory, ownedSet]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? '' : curr));
    }, 2600);
  };

  const handleSetPrimary = async () => {
    if (!activeTag || isCurrentPrimary || settingPrimary) return;
    setSettingPrimary(true);
    try {
      await setPrimaryPersona(activeTag.id);
      showToast(`已將 ${activeTag.name} 設為代表角色`);
    } catch (err) {
      showToast(err?.message || '設定代表角色失敗');
    } finally {
      setSettingPrimary(false);
    }
  };

  const toggleItem = async (item) => {
    if (!activeTag) return;
    if (!ownedSet.has(item.id)) {
      setConfirmItem(item);
      return;
    }
    const slotKey = item.outfitKey;
    try {
      if (selectedTagId !== activeTag.id) {
        setSelectedTagId(activeTag.id);
      }
      if (displayOutfit[slotKey] === item.id) {
        await unequip(slotKey);
      } else {
        await equip(slotKey, item.id);
      }
    } catch (err) {
      showToast(err?.message || '更新穿搭失敗，請稍後再試');
    }
  };

  const handleConfirmPurchaseAndEquip = async () => {
    if (!confirmItem || !activeTag || buyingId) return;
    const target = confirmItem;
    try {
      await buyItem(target.id);
      await equip(target.outfitKey, target.id);
      setConfirmItem(null);
    } catch (err) {
      setConfirmItem(null);
      showToast(err?.message || '兌換失敗，請稍後再試');
    }
  };

  return (
    <SafeAreaLayout
      contentClassName="pt-4 sm:safe-area-top gap-3 pb-4"
      footer={
        <FloatingDock
          activeTab="wardrobe"
          onSelect={(tabId) => navigate(DOCK_ROUTES[tabId] || '/explore')}
        />
      }
    >
      {/* Floating Toast (for primary persona switch / errors only) */}
      {toast && (
        <div
          role="status"
          className="fixed top-5 left-1/2 -translate-x-1/2 z-50 max-w-[360px] w-[calc(100%-32px)] rounded-pill bg-[#111827]/95 text-white px-5 py-2.5 shadow-xl text-center text-sub font-bold"
        >
          {toast}
        </div>
      )}

      {/* Header: Title + Coins Pill */}
      <header className="flex items-center justify-between gap-2 w-full">
        <h1 className="font-display text-[29px] leading-tight text-ink">魔法更衣室</h1>
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="inline-flex items-center gap-1.5 h-[34px] px-3.5 rounded-pill bg-[#fef3c7] text-[#92400e] text-[14px] font-bold hover:brightness-95 transition cursor-pointer"
        >
          <span className="size-[16px] rounded-full bg-[#fbbf24] inline-block" aria-hidden="true" />
          <span className="tabular-nums">{meStatus === 'loading' ? '…' : coins}</span>
        </button>
      </header>

      {/* Unlocked Personas Loading / Error / Empty */}
      {personaStatus === 'loading' ? (
        <div className="flex flex-col gap-3">
          <div className="flex gap-2">
            <div className="h-[34px] w-24 rounded-pill bg-white/80 animate-pulse" />
            <div className="h-[34px] w-24 rounded-pill bg-white/80 animate-pulse" />
          </div>
          <div className="w-full h-[240px] rounded-[28px] bg-white/80 animate-pulse" />
        </div>
      ) : personaStatus === 'error' ? (
        <Card padding="md" className="rounded-[24px] py-8 flex flex-col items-center text-center gap-3">
          <PersonaCanvas personaId="star" size={76} showDefaultOutfit={false} />
          <Heading level="h3">無法載入已解鎖角色</Heading>
          <Text variant="sub">{personaError || '請稍後再試'}</Text>
          <Button variant="secondary" size="sm" onClick={() => reloadPersonas()}>
            重新載入
          </Button>
        </Card>
      ) : unlockedTags.length === 0 ? (
        <Card
          padding="md"
          className="rounded-[28px] py-10 px-6 flex flex-col items-center text-center gap-4 shadow-card mt-2"
        >
          <div
            className="relative w-full h-[180px] rounded-[24px] overflow-hidden flex items-center justify-center"
            style={{
              backgroundImage: 'linear-gradient(155deg, #dcfce7 0%, #e0f2fe 55%, #ede9fe 100%)',
            }}
          >
            <div className="absolute left-5 bottom-4 -rotate-12 pointer-events-none">
              <PersonaCanvas personaId="ladybug" size={76} showDefaultOutfit={false} />
            </div>
            <div className="relative z-10">
              <PersonaCanvas personaId="green-apple" size={112} showDefaultOutfit={false} />
            </div>
            <div className="absolute right-5 top-4 rotate-12 pointer-events-none">
              <PersonaCanvas personaId="peach" size={74} showDefaultOutfit={false} />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Heading level="h3">完成第一份測驗，解鎖你的第一個人格</Heading>
            <Text variant="sub" className="text-muted">
              每完成一份測驗，就多一個人格可以打扮
            </Text>
          </div>

          <Button variant="cta" fullWidth onClick={() => navigate('/quiz')} className="mt-1">
            開始測驗
          </Button>
        </Card>
      ) : (
        <>
          {/* Persona Selector Pills (only unlocked personas, star on primary) */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar -mx-6 px-6">
            {unlockedTags.map((tag) => {
              const isActive = activeTag?.id === tag.id;
              const isPrimary = tag.id === primaryPersonaTagId;
              return (
                <button
                  key={tag.id}
                  type="button"
                  onClick={() => setSelectedTagId(tag.id)}
                  className={[
                    'h-[34px] px-4 rounded-pill text-sub font-bold whitespace-nowrap transition-colors cursor-pointer inline-flex items-center gap-1',
                    isActive ? 'bg-primary text-white' : 'bg-white text-muted hover:bg-aurora',
                  ].join(' ')}
                >
                  {isPrimary && <span aria-label="代表角色">⭐</span>}
                  <span>{tag.name}</span>
                </button>
              );
            })}
          </div>

          {/* Mint-to-Blue Live <Character /> Preview Stage */}
          <div
            className="relative w-full h-[240px] rounded-[28px] overflow-hidden flex flex-col items-center justify-between p-4"
            style={{
              backgroundImage: 'linear-gradient(173deg, #dcfce7 7%, #e0f2fe 93%)',
            }}
          >
            <div className="flex-1 flex items-center justify-center">
              <Character id={activeTag.personaId} outfit={displayOutfit} size={156} />
            </div>

            <div className="w-full flex items-end justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[18px] font-bold text-ink leading-tight truncate">
                  {activeTag.name}
                </p>
                <p className="text-label text-muted mt-0.5">
                  {persona?.shapeName || '泡泡角色'}的今日穿搭
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {isCurrentPrimary ? (
                  <span className="inline-flex items-center gap-1 h-[32px] px-3 rounded-pill bg-[#fef3c7] text-[#92400e] text-caption font-bold whitespace-nowrap">
                    ⭐ 代表角色
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={settingPrimary}
                    onClick={handleSetPrimary}
                    className="h-[32px] px-3 rounded-pill bg-primary text-white text-caption font-bold shadow-card hover:bg-primary-hover transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
                  >
                    設為代表角色
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => navigate('/shop')}
                  className="h-[32px] px-3.5 rounded-pill bg-white text-primary text-caption font-bold shadow-card hover:bg-aurora transition-colors cursor-pointer whitespace-nowrap"
                >
                  專屬穿搭
                </button>
              </div>
            </div>
          </div>

          {/* Category Filter Pills (Dark Active) */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar -mx-6 px-6">
            {WARDROBE_CATEGORIES.map((cat) => {
              const isActive = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={[
                    'h-[34px] px-3.5 rounded-pill text-sub font-bold whitespace-nowrap transition-colors cursor-pointer',
                    isActive ? 'bg-ink text-white' : 'bg-white text-muted hover:bg-aurora',
                  ].join(' ')}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* 3-Column Accessory Grid */}
          {wardrobeStatus === 'loading' ? (
            <div className="grid grid-cols-3 gap-2.5">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-[108px] rounded-[20px] bg-white/80 animate-pulse border-2 border-white"
                />
              ))}
            </div>
          ) : wardrobeStatus === 'error' ? (
            <div className="rounded-[20px] bg-white p-5 text-center shadow-card flex flex-col items-center gap-3">
              <p className="text-sub text-muted">{wardrobeError || '載入配件清單失敗'}</p>
              <Button variant="secondary" size="sm" onClick={() => reload()}>
                重新載入
              </Button>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="rounded-[20px] bg-white p-5 text-center shadow-card">
              <p className="text-sub text-muted">此分類目前沒有配件</p>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2.5">
              {filteredItems.map((item) => {
                const isOwned = ownedSet.has(item.id);
                const isEquipped = isOwned && displayOutfit[item.outfitKey] === item.id;
                const isSaving = savingSlot === item.outfitKey;
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={isSaving}
                    onClick={() => toggleItem(item)}
                    className={[
                      'relative h-[108px] rounded-[20px] bg-white flex flex-col items-center justify-center gap-2 p-2 transition-all cursor-pointer disabled:opacity-60',
                      isEquipped
                        ? 'border-2 border-primary shadow-card'
                        : isOwned
                          ? 'border-2 border-white hover:border-line'
                          : 'border-2 border-white/60 opacity-55 hover:opacity-85',
                    ].join(' ')}
                  >
                    {isEquipped && (
                      <span
                        aria-label="已穿戴"
                        className="absolute top-2 right-2 size-[22px] rounded-full bg-primary text-white inline-flex items-center justify-center animate-check-pop"
                      >
                        <Icon name="check" size={12} />
                      </span>
                    )}
                    {!isOwned && (
                      <span
                        aria-label="尚未擁有"
                        className="absolute top-1.5 right-1.5 h-[20px] px-1.5 rounded-pill bg-[#fef3c7] text-[#92400e] text-[10px] font-bold inline-flex items-center gap-0.5"
                      >
                        <Icon name="lock" size={10} />
                        <span className="tabular-nums">◉ {item.price}</span>
                      </span>
                    )}
                    <AccessoryThumb item={item} />
                    <span className="text-sub font-bold text-ink">{item.name}</span>
                  </button>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Shared Purchase Confirm Modal */}
      <PurchaseConfirmModal
        item={confirmItem}
        coins={coins}
        loading={Boolean(buyingId)}
        description="兌換後會立即幫目前的角色穿上"
        onCancel={() => setConfirmItem(null)}
        onConfirm={handleConfirmPurchaseAndEquip}
        onGoQuiz={() => {
          setConfirmItem(null);
          navigate('/quiz');
        }}
      />
    </SafeAreaLayout>
  );
}

export default WardrobePage;
