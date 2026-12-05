import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Button,
  CATALOG_ITEMS,
  FloatingDock,
  Icon,
  PersonaCanvas,
  SafeAreaLayout,
  WARDROBE_CATEGORIES,
  getPersonaById,
} from '../design-system';

const WARDROBE_PERSONAS = [
  { id: 'green-apple', label: '共同成長型' },
  { id: 'octopus', label: '平等共決型' },
  { id: 'peach', label: '共享互助型' },
];

const WARDROBE_ITEMS_LIST = CATALOG_ITEMS.filter((item) => item.inWardrobe || item.owned);

const DOCK_ROUTES = {
  quiz: '/quiz',
  chat: '/chat',
  explore: '/explore',
  wardrobe: '/wardrobe',
  profile: '/profile',
};

/**
 * 12 魔法更衣室 (Figma node 93:2643)
 */
export function WardrobePage() {
  const navigate = useNavigate();
  const [selectedPersonaId, setSelectedPersonaId] = useState('green-apple');
  const [selectedCategory, setSelectedCategory] = useState('全部');
  const [equippedIds, setEquippedIds] = useState(() =>
    WARDROBE_ITEMS_LIST.filter((i) => i.equippedByDefault).map((i) => i.id),
  );
  const [savedNotice, setSavedNotice] = useState(false);

  const persona = getPersonaById(selectedPersonaId);
  const filteredItems =
    selectedCategory === '全部'
      ? WARDROBE_ITEMS_LIST
      : WARDROBE_ITEMS_LIST.filter((item) => item.category === selectedCategory);

  const toggleItem = (id) => {
    setEquippedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleSave = () => {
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
          const isActive = selectedPersonaId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedPersonaId(item.id)}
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

      {/* Mint-to-Blue Preview Stage */}
      <div
        className="relative w-full h-[230px] rounded-[28px] overflow-hidden flex flex-col items-center justify-between p-4"
        style={{
          backgroundImage: 'linear-gradient(173deg, #dcfce7 7%, #e0f2fe 93%)',
        }}
      >
        <div className="flex-1 flex items-center justify-center">
          <PersonaCanvas personaId={persona.id} size={150} showDefaultOutfit={false} />
        </div>

        <div className="w-full flex items-end justify-between gap-2">
          <div>
            <p className="text-[18px] font-bold text-ink leading-tight">{persona.name}</p>
            <p className="text-label text-muted mt-0.5">
              {persona.shapeName}的今日穿搭
            </p>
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
          const isEquipped = equippedIds.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => toggleItem(item.id)}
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
              <img
                src={item.src}
                alt={item.name}
                className="h-[44px] w-auto max-w-[72px] object-contain"
              />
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
