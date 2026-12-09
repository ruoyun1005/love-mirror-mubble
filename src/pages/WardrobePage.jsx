import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Button,
  CATALOG_ITEMS,
  Character,
  FloatingDock,
  Icon,
  SafeAreaLayout,
  WARDROBE_CATEGORIES,
  getPersonaById,
} from '../design-system';

const WARDROBE_PERSONAS = [
  { id: 'pebbles', personaId: 'green-apple', label: '共同成長型' },
  { id: 'square', personaId: 'octopus', label: '平等共決型' },
  { id: 'flower', personaId: 'peach', label: '共享互助型' },
  { id: 'chain', personaId: 'capybara', label: '家庭連結型' },
  { id: 'fan', personaId: 'crescent-moon', label: '隱私界線型' },
];

const DEFAULT_OUTFIT = {
  hat: 'straw-hat',
  eyes: 'round-glasses',
  shoes: 'canvas-shoes',
  hand: 'camera-prop',
};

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
  const [selectedCharacterId, setSelectedCharacterId] = useState('pebbles');
  const [selectedCategory, setSelectedCategory] = useState('全部');
  const [outfitsByChar, setOutfitsByChar] = useState(() => {
    try {
      const saved = localStorage.getItem('loveBubbleOutfits');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    return { pebbles: DEFAULT_OUTFIT };
  });
  const [savedNotice, setSavedNotice] = useState(false);

  const activeEntry =
    WARDROBE_PERSONAS.find((p) => p.id === selectedCharacterId) || WARDROBE_PERSONAS[0];
  const persona = getPersonaById(activeEntry.personaId);
  const currentOutfit = outfitsByChar[selectedCharacterId] || {};

  const filteredItems =
    selectedCategory === '全部'
      ? CATALOG_ITEMS
      : CATALOG_ITEMS.filter((item) => item.category === selectedCategory);

  const toggleItem = (item) => {
    const slotKey = item.outfitKey;
    setOutfitsByChar((prev) => {
      const prevOutfit = prev[selectedCharacterId] || {};
      const nextOutfit = { ...prevOutfit };
      if (nextOutfit[slotKey] === item.id) {
        delete nextOutfit[slotKey];
      } else {
        nextOutfit[slotKey] = item.id;
      }
      return { ...prev, [selectedCharacterId]: nextOutfit };
    });
  };

  const handleSave = () => {
    try {
      localStorage.setItem('loveBubbleOutfits', JSON.stringify(outfitsByChar));
    } catch {
      // ignore storage errors
    }
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  return (
    <SafeAreaLayout
      contentClassName="pt-4 sm:safe-area-top gap-3"
      footer={
        <FloatingDock
          activeTab="wardrobe"
          onSelect={(tabId) => navigate(DOCK_ROUTES[tabId] || '/explore')}
        />
      }
    >
      {/* Header: Title + Coins Pill */}
      <header className="flex items-center justify-between gap-2 w-full">
        <h1 className="font-display text-[29px] leading-tight text-ink">魔法更衣室</h1>
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="inline-flex items-center gap-1.5 h-[34px] px-3.5 rounded-pill bg-[#fef3c7] text-[#92400e] text-[14px] font-bold hover:brightness-95 transition cursor-pointer"
        >
          <span className="size-[16px] rounded-full bg-[#fbbf24] inline-block" aria-hidden="true" />
          <span className="tabular-nums">280</span>
        </button>
      </header>

      {/* Persona Selector Pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar -mx-6 px-6">
        {WARDROBE_PERSONAS.map((item) => {
          const isActive = selectedCharacterId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedCharacterId(item.id)}
              className={[
                'h-[34px] px-4 rounded-pill text-sub font-bold whitespace-nowrap transition-colors cursor-pointer',
                isActive ? 'bg-primary text-white' : 'bg-white text-muted hover:bg-aurora',
              ].join(' ')}
            >
              {item.label}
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
          <Character id={selectedCharacterId} outfit={currentOutfit} size={156} />
        </div>

        <div className="w-full flex items-end justify-between gap-2">
          <div>
            <p className="text-[18px] font-bold text-ink leading-tight">{persona.name}</p>
            <p className="text-label text-muted mt-0.5">{persona.shapeName}的今日穿搭</p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="h-[34px] px-4 rounded-pill bg-white text-primary text-sub font-bold shadow-card hover:bg-aurora transition-colors cursor-pointer"
          >
            專屬穿搭
          </button>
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
      <div className="grid grid-cols-3 gap-2.5">
        {filteredItems.map((item) => {
          const isEquipped = currentOutfit[item.outfitKey] === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => toggleItem(item)}
              className={[
                'relative h-[108px] rounded-[20px] bg-white flex flex-col items-center justify-center gap-2 p-2 transition-all cursor-pointer',
                isEquipped
                  ? 'border-2 border-primary shadow-card'
                  : 'border-2 border-white hover:border-line',
              ].join(' ')}
            >
              {isEquipped && (
                <span
                  aria-label="已穿戴"
                  className="absolute top-2 right-2 size-[22px] rounded-full bg-primary text-white inline-flex items-center justify-center"
                >
                  <Icon name="check" size={12} />
                </span>
              )}
              <AccessoryThumb item={item} />
              <span className="text-sub font-bold text-ink">{item.name}</span>
            </button>
          );
        })}
      </div>

      {/* Save CTA */}
      <div className="pt-1 pb-2">
        <Button variant="cta" fullWidth onClick={handleSave}>
          {savedNotice ? '已儲存今日穿搭 ✓' : '確認儲存穿搭'}
        </Button>
      </div>
    </SafeAreaLayout>
  );
}

export default WardrobePage;
