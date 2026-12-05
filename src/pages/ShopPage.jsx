import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CATALOG_ITEMS,
  Card,
  Chip,
  FloatingDock,
  Heading,
  Icon,
  SafeAreaLayout,
  Text,
  WARDROBE_CATEGORIES,
} from '../design-system';

const SHOP_ITEM_IDS = [
  'indigo-knit-vest',
  'straw-hat',
  'aurora-bubble',
  'mist-pants',
  'daily-tote',
  'warm-mug',
];

const TILE_BG = {
  aurora: 'bg-aurora',
  peach: 'bg-peach',
  lavender: 'bg-lavender',
  blue: 'bg-blue',
  rose: 'bg-rose',
  mint: 'bg-mint',
};

const DOCK_ROUTES = {
  quiz: '/quiz',
  chat: '/chat',
  explore: '/explore',
  wardrobe: '/wardrobe',
  profile: '/profile',
};

/**
 * 13 泡泡造型商店 (Figma node 65:2242)
 */
export function ShopPage({ initialCoins = 280 }) {
  const navigate = useNavigate();
  const [coins, setCoins] = useState(initialCoins);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [ownedIds, setOwnedIds] = useState(
    CATALOG_ITEMS.filter((i) => i.owned).map((i) => i.id),
  );
  const [notice, setNotice] = useState('');

  const shopItems = useMemo(() => {
    const base = SHOP_ITEM_IDS.map((id) =>
      CATALOG_ITEMS.find((item) => item.id === id),
    ).filter(Boolean);

    if (selectedCategory === 'all') return base;
    return base.filter((item) => item.category === selectedCategory);
  }, [selectedCategory]);

  const handleRedeem = (item) => {
    if (ownedIds.includes(item.id)) return;
    if (coins < item.price) {
      setNotice('泡泡幣不足，完成測驗或成就任務即可免費獲得！');
      return;
    }
    setCoins((prev) => prev - item.price);
    setOwnedIds((prev) => [...prev, item.id]);
    setNotice(`已成功兌換「${item.name}」！`);
  };

  return (
    <SafeAreaLayout
      contentClassName="pt-3 sm:safe-area-top gap-3"
      footer={
        <FloatingDock
          activeTab="wardrobe"
          onSelect={(tabId) => navigate(DOCK_ROUTES[tabId] || '/explore')}
        />
      }
    >
      {/* Header */}
      <div className="flex flex-col gap-1">
        <Heading level="h2" className="text-[25px]">
          泡泡造型商店
        </Heading>
        <Text variant="sub">為你的每一種個性，加一點喜歡。</Text>
      </div>

      {/* Balance Card */}
      <div className="bg-aurora rounded-card px-4 py-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Icon name="coin" size={44} />
          <div>
            <Text variant="caption">可用泡泡幣</Text>
            <p className="text-h1 font-bold text-ink leading-tight tabular-nums">
              {coins}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => navigate('/profile')}
          className="h-[34px] px-4 rounded-pill bg-white text-caption font-bold text-primary shadow-card hover:bg-lavender/50 transition-colors cursor-pointer whitespace-nowrap"
        >
          做任務賺幣 →
        </button>
      </div>

      {/* Category Filter Strip */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar -mx-6 px-6">
        {WARDROBE_CATEGORIES.map((cat) => {
          const isSelected = cat.id === selectedCategory;
          return (
            <Chip
              key={cat.id}
              variant={isSelected ? 'solid' : 'default'}
              size="sm"
              onClick={() => setSelectedCategory(cat.id)}
            >
              {cat.label}
            </Chip>
          );
        })}
      </div>

      {notice && (
        <div className="bg-white border border-line rounded-input px-3.5 py-2 text-caption text-primary font-bold">
          {notice}
        </div>
      )}

      {/* 3-Column Shop Grid */}
      <div className="grid grid-cols-3 gap-2.5">
        {shopItems.map((item) => {
          const isOwned = ownedIds.includes(item.id);
          return (
            <Card
              key={item.id}
              padding="none"
              className="p-2.5 flex flex-col gap-2 rounded-button"
            >
              <div
                className={[
                  'aspect-square w-full rounded-input flex items-center justify-center p-2',
                  TILE_BG[item.tone] || TILE_BG.aurora,
                ].join(' ')}
              >
                {item.iconSrc && (
                  <img
                    src={item.iconSrc}
                    alt={item.name}
                    className="max-h-[48px] max-w-[48px] object-contain"
                  />
                )}
              </div>

              <p className="text-caption font-bold text-ink truncate">{item.name}</p>

              <div className="flex items-center justify-between gap-1">
                <span className="text-micro text-muted tabular-nums whitespace-nowrap">
                  ◉ {item.price}
                </span>
                {isOwned ? (
                  <span className="inline-flex items-center justify-center h-[24px] px-2 rounded-pill bg-canvas text-micro font-bold text-hint whitespace-nowrap">
                    已擁有
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleRedeem(item)}
                    className="inline-flex items-center justify-center h-[24px] px-2.5 rounded-pill bg-primary text-micro font-bold text-white hover:bg-primary-hover transition-colors cursor-pointer whitespace-nowrap"
                  >
                    兌換
                  </button>
                )}
              </div>
            </Card>
          );
        })}
      </div>

      {/* Bottom Promo Banner */}
      <button
        type="button"
        onClick={() => navigate('/profile')}
        className="mt-1 w-full bg-peach rounded-button px-4 py-3.5 text-left hover:opacity-95 transition-opacity cursor-pointer"
      >
        <p className="text-sub font-bold text-ink">喜歡的造型，用探索自己來換。</p>
        <p className="text-caption text-muted mt-0.5">
          完成測驗與成就任務，免費賺取泡泡幣 →
        </p>
      </button>
    </SafeAreaLayout>
  );
}

export default ShopPage;
