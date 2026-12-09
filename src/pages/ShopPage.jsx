import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CATALOG_ITEMS,
  FloatingDock,
  PersonaCanvas,
  SafeAreaLayout,
  Text,
  WARDROBE_CATEGORIES,
} from '../design-system';

const DOCK_ROUTES = {
  quiz: '/quiz',
  chat: '/chat',
  explore: '/explore',
  wardrobe: '/wardrobe',
  profile: '/profile',
};

function ShopItemThumb({ item }) {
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
      className="h-[42px] w-auto max-w-[72px] object-contain"
      style={item.artRotate ? { transform: `rotate(${item.artRotate}deg)` } : undefined}
    />
  );
}

/**
 * 13 泡泡造型商店 (Figma node 93:2814 & 136:4331 catalog)
 */
export function ShopPage() {
  const navigate = useNavigate();
  const [coins, setCoins] = useState(280);
  const [selectedCategory, setSelectedCategory] = useState('全部');
  const [ownedIds, setOwnedIds] = useState(() =>
    CATALOG_ITEMS.filter((i) => i.owned).map((i) => i.id),
  );

  const filteredItems =
    selectedCategory === '全部'
      ? CATALOG_ITEMS
      : CATALOG_ITEMS.filter((item) => item.category === selectedCategory);

  const handleBuy = (item) => {
    if (ownedIds.includes(item.id) || coins < item.price) return;
    setCoins((prev) => prev - item.price);
    setOwnedIds((prev) => [...prev, item.id]);
  };

  return (
    <SafeAreaLayout
      contentClassName="pt-4 sm:safe-area-top gap-4"
      footer={
        <FloatingDock
          activeTab="wardrobe"
          onSelect={(tabId) => navigate(DOCK_ROUTES[tabId] || '/explore')}
        />
      }
    >
      {/* Header */}
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-[29px] leading-tight text-ink">泡泡造型商店</h1>
        <Text variant="body" className="text-muted">
          為你的每一種個性，加一點喜歡。
        </Text>
      </div>

      {/* Amber-to-Pink Coin Balance Card */}
      <div
        className="relative w-full h-[104px] rounded-[24px] overflow-hidden px-5 py-3.5 flex flex-col justify-between"
        style={{
          backgroundImage: 'linear-gradient(155deg, #f59e0b 13%, #f472b6 87%)',
        }}
      >
        <div className="relative z-10">
          <p className="text-sub text-[#fff7ed]">可用泡泡幣</p>
          <p className="text-[32px] font-bold text-white leading-tight tabular-nums mt-0.5">
            ◉ {coins}
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/profile')}
          className="relative z-10 self-start text-sub font-bold text-white hover:underline cursor-pointer"
        >
          做任務賺幣 →
        </button>

        <div aria-hidden="true" className="absolute right-1 -top-2 pointer-events-none">
          <PersonaCanvas personaId="sun" size={112} showDefaultOutfit={false} />
        </div>
      </div>

      {/* Category Filter Pills */}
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

      {/* 3-Column Shop Grid */}
      <div className="grid grid-cols-3 gap-2.5">
        {filteredItems.map((item) => {
          const isOwned = ownedIds.includes(item.id);
          const canAfford = coins >= item.price;
          return (
            <div
              key={item.id}
              className="h-[138px] rounded-[20px] bg-white p-2.5 flex flex-col items-center justify-between shadow-card"
            >
              <div className="h-[48px] flex items-center justify-center">
                <ShopItemThumb item={item} />
              </div>
              <p className="text-sub font-bold text-ink">{item.name}</p>

              {isOwned ? (
                <span className="inline-flex items-center justify-center h-[24px] px-3 rounded-pill bg-[#ccfbf1] text-[#0f766e] text-label font-bold">
                  已擁有
                </span>
              ) : (
                <div className="w-full flex items-center justify-between gap-1">
                  <span className="text-label font-bold text-[#92400e] tabular-nums whitespace-nowrap">
                    ◉ {item.price}
                  </span>
                  <button
                    type="button"
                    disabled={!canAfford}
                    onClick={() => handleBuy(item)}
                    className="h-[24px] px-2.5 rounded-pill bg-primary text-white text-label font-bold hover:bg-primary-hover transition-colors cursor-pointer disabled:opacity-40 whitespace-nowrap"
                  >
                    兌換
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Earn Coins Callout */}
      <button
        type="button"
        onClick={() => navigate('/profile')}
        className="w-full rounded-[20px] bg-aurora px-5 py-4 text-left hover:bg-lavender/70 transition-colors cursor-pointer"
      >
        <p className="text-body font-bold text-ink">喜歡的造型，用探索自己來換。</p>
        <p className="text-sub font-medium text-primary mt-1">
          完成測驗與成就任務，免費賺取泡泡幣 →
        </p>
      </button>
    </SafeAreaLayout>
  );
}

export default ShopPage;
