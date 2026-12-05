import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BottomSheet,
  Button,
  Card,
  Chip,
  FloatingDock,
  Heading,
  Icon,
  PERSONAS,
  PersonaCanvas,
  SafeAreaLayout,
  Text,
} from '../design-system';

const DEFAULT_UNLOCKED_IDS = [
  'green-apple',
  'octopus',
  'peach',
  'capybara',
  'crescent-moon',
];

const DOCK_ROUTES = {
  quiz: '/quiz',
  chat: '/chat',
  explore: '/explore',
  wardrobe: '/wardrobe',
  profile: '/profile',
};

/**
 * 09 二十人格圖鑑 (Figma node 65:1624)
 */
export function PersonasEncyclopediaPage({ unlockedIds = DEFAULT_UNLOCKED_IDS }) {
  const navigate = useNavigate();
  const [selectedPersona, setSelectedPersona] = useState(null);

  const isSelectedUnlocked = selectedPersona
    ? unlockedIds.includes(selectedPersona.id)
    : false;

  return (
    <SafeAreaLayout
      contentClassName="pt-3 sm:safe-area-top gap-3"
      footer={
        <FloatingDock
          activeTab="quiz"
          onSelect={(tabId) => navigate(DOCK_ROUTES[tabId] || '/explore')}
        />
      }
    >
      {/* Header */}
      <div className="flex flex-col gap-1">
        <Heading level="h1">你的同頻宇宙</Heading>
        <Text variant="sub">20 種角色，收藏每一個真實的自己。</Text>
      </div>

      {/* Unlock Counter Row */}
      <div className="flex items-center gap-3 pt-1">
        <Chip variant="solid" size="sm">
          已解鎖 {unlockedIds.length} / {PERSONAS.length}
        </Chip>
        <Text variant="caption">淡色角色完成對應測驗後解鎖</Text>
      </div>

      {/* 4-Column 20 Personas Grid */}
      <div className="grid grid-cols-4 gap-2.5 pt-1">
        {PERSONAS.map((persona) => {
          const unlocked = unlockedIds.includes(persona.id);
          return (
            <Card
              key={persona.id}
              padding="none"
              interactive
              onClick={() => setSelectedPersona(persona)}
              className="relative p-2 pt-2.5 flex flex-col items-center gap-1 rounded-button"
            >
              {unlocked && (
                <span
                  aria-label="已解鎖"
                  className="absolute top-1.5 right-1.5 size-4 rounded-pill bg-teal text-white inline-flex items-center justify-center"
                >
                  <Icon name="check" size={10} />
                </span>
              )}
              <PersonaCanvas
                personaId={persona.id}
                size={60}
                className={unlocked ? 'opacity-100' : 'opacity-30'}
              />
              <span
                className={[
                  'text-micro text-center truncate w-full',
                  unlocked ? 'font-bold text-ink' : 'font-normal text-hint',
                ].join(' ')}
              >
                {persona.name}
              </span>
            </Card>
          );
        })}
      </div>

      <Text variant="caption" className="text-center pt-2 pb-1">
        完成測驗，就能把角色帶進你的更衣室。
      </Text>

      {/* Persona Detail BottomSheet */}
      <BottomSheet
        open={Boolean(selectedPersona)}
        onClose={() => setSelectedPersona(null)}
        title={selectedPersona?.name}
        subtitle={
          selectedPersona
            ? `${selectedPersona.code} / ${selectedPersona.id} · ${
                isSelectedUnlocked ? '已解鎖角色' : '尚未解鎖'
              }`
            : ''
        }
      >
        {selectedPersona && (
          <div className="flex flex-col items-center gap-4 pt-2">
            <PersonaCanvas
              personaId={selectedPersona.id}
              size={140}
              className={isSelectedUnlocked ? 'opacity-100' : 'opacity-40'}
            />
            {isSelectedUnlocked ? (
              <Button
                variant="primary"
                fullWidth
                onClick={() => {
                  setSelectedPersona(null);
                  navigate('/wardrobe');
                }}
              >
                帶進魔法更衣室穿搭
              </Button>
            ) : (
              <Button
                variant="secondary"
                fullWidth
                onClick={() => {
                  setSelectedPersona(null);
                  navigate('/quiz');
                }}
              >
                前往心理測驗解鎖
              </Button>
            )}
          </div>
        )}
      </BottomSheet>
    </SafeAreaLayout>
  );
}

export default PersonasEncyclopediaPage;
