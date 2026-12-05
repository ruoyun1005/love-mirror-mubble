import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Button,
  CATALOG_ITEMS,
  Card,
  Chip,
  FloatingDock,
  Heading,
  Icon,
  PersonaCanvas,
  SafeAreaLayout,
  Text,
  WARDROBE_CATEGORIES,
} from '../design-system';

const WARDROBE_PERSONAS = [
  { id: 'green-apple', name: '共同成長型', subtitle: '青蘋果的今日穿搭' },
  { id: 'octopus', name: '平等共決型', subtitle: '小章魚的今日穿搭' },
  { id: 'peach', name: '共享互助型', subtitle: '水蜜桃的今日穿搭' },
];

const DOCK_ROUTES = {
  quiz: '/quiz',
  chat: '/chat',
  explore: '/explore',
  wardrobe: '/wardrobe',
  profile: '/profile',
};

/**
 * 12 魔法更衣室 (Figma node 65:2071)
 */
export function WardrobePage({ coins = 280 }) {
  const navigate = useNavigate();
  const [selectedPersonaId, setSelectedPersonaId] = useState('green-apple');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [equippedIds, setEquippedIds] = useState(['indigo-knit-vest']);
  const [savedNotice, setSavedNotice] = useState(false);

  const activePersona =
    WARDROBE_PERSONAS.find((p) => p.id === selectedPersonaId) || WARDROBE_PERSONAS[0];

  const ownedItems = useMemo(() => {
    return CATALOG_ITEMS.filter((item) => {
      if (!item.owned) return false;
      if (selectedCategory === 'all') return true;
      return item.category === selectedCategory;
    });
  }, [selectedCategory]);

  const toggleEquip = (item) => {
    setEquippedIds((prev) => {
      if (prev.includes(item.id)) {
        return prev.filter((id) => id !== item.id);
      }
      // Replace any other item in the same layer category
      const sameCategoryIds = CATALOG_ITEMS.filter(
        (c) => c.category === item.category,
      ).map((c) => c.id);
      return [...prev.filter((id) => !sameCategoryIds.includes(id)), item.id];
    });
    setSavedNotice(false);
  };

  const equippedTop = CATALOG_ITEMS.find(
    (item) => item.category === 'top' && equippedIds.includes(item.id),
  );

  const handleSave = () => {
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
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
      {/* Header Row */}
      <div className="flex items-center justify-between gap-2">
        <Heading level="h2">魔法更衣室</Heading>
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="inline-flex items-center gap-1.5 h-[28px] px-3.5 rounded-pill bg-peach text-caption font-bold text-ink hover:opacity-90 transition-opacity cursor-pointer tabular-nums"
        >
          <span>◉</span>
          <span>{coins}</span>
        </button>
      </div>

      {/* Persona Switcher Chips */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar -mx-6 px-6">
        {WARDROBE_PERSONAS.map((persona) => {
          const isSelected = persona.id === selectedPersonaId;
          return (
            <Chip
              key={persona.id}
              variant={isSelected ? 'solid' : 'default'}
              size="sm"
              onClick={() => setSelectedPersonaId(persona.id)}
              className="flex-1"
            >
              {persona.name}
            </Chip>
          );
        })}
      </div>

      {/* Dressed Avatar Stage */}
      <div className="bg-lavender rounded-card px-5 pt-4 pb-4 flex flex-col items-center gap-2">
        <PersonaCanvas
          personaId={activePersona.id}
          size={172}
          showDefaultOutfit={false}
          layers={{
            top: equippedTop?.overlaySrc || null,
          }}
        />
        <div className="w-full flex items-end justify-between gap-2 pt-1">
          <div>
            <Heading level="h3">{activePersona.name}</Heading>
            <Text variant="caption" className="text-muted">
              {activePersona.subtitle}
            </Text>
          </div>
          <span className="inline-flex items-center justify-center h-[30px] px-3.5 rounded-pill bg-white text-caption font-bold text-primary shadow-card">
            專屬穿搭
          </span>
        </div>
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

      {/* Owned Accessories Grid */}
      <div className="grid grid-cols-3 gap-2.5">
        {ownedItems.map((item) => {
          const isEquipped = equippedIds.includes(item.id);
          return (
            <Card
              key={item.id}
              padding="none"
              interactive
              onClick={() => toggleEquip(item)}
              className={[
                'relative p-3 flex flex-col items-center justify-between gap-2 min-h-[96px] rounded-button border-[1.5px]',
                isEquipped ? 'border-primary' : 'border-transparent',
              ].join(' ')}
            >
              {isEquipped && (
                <span
                  aria-label="已穿戴"
                  className="absolute top-2 right-2 size-5 rounded-pill bg-primary text-white inline-flex items-center justify-center"
                >
                  <Icon name="check" size={12} />
                </span>
              )}

              <div className="h-[44px] flex items-center justify-center">
                {item.iconSrc ? (
                  <img
                    src={item.iconSrc}
                    alt={item.name}
                    className="h-[40px] w-auto object-contain"
                  />
                ) : (
                  <Icon name={item.iconType || 'glasses'} size={36} className="text-muted" />
                )}
              </div>

              <span
                className={[
                  'text-caption text-center truncate w-full',
                  isEquipped ? 'font-bold text-ink' : 'font-normal text-ink',
                ].join(' ')}
              >
                {item.name}
              </span>
            </Card>
          );
        })}
      </div>

      {/* Save CTA */}
      <div className="pt-1">
        <Button variant="primary" fullWidth onClick={handleSave}>
          {savedNotice ? '已儲存今日穿搭 ✓' : '確認儲存穿搭'}
        </Button>
      </div>
    </SafeAreaLayout>
  );
}

export default WardrobePage;
