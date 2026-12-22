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
import { useUnlockedPersonas } from '../hooks/useUnlockedPersonas';

const UNLOCKED_BG_BY_TONE = {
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

/**
 * 09 二十人格圖鑑 (Figma node 93:2196)
 * 透過 useUnlockedPersonas() 從 quizApi 讀取解鎖狀態。
 */
export function PersonasEncyclopediaPage({ unlockedIds: unlockedIdsProp }) {
  const navigate = useNavigate();
  const { status, unlockedPersonaIds, unlockedTags, error, reload } = useUnlockedPersonas();
  const [selectedPersona, setSelectedPersona] = useState(null);

  const hasOverride = Array.isArray(unlockedIdsProp);
  const resolvedStatus = hasOverride ? 'ready' : status;
  const unlockedIds = hasOverride ? unlockedIdsProp : unlockedPersonaIds;

  const isSelectedUnlocked = selectedPersona
    ? unlockedIds.includes(selectedPersona.id)
    : false;

  const handleViewReport = () => {
    if (!selectedPersona) return;
    const tag = unlockedTags.find((t) => t.personaId === selectedPersona.id);
    // 同一份測驗重測後可能解鎖兩個角色，結果頁只會顯示最新的，此時改看該角色自己的分析
    const isOnlyResult =
      tag?.quizId && unlockedTags.filter((t) => t.quizId === tag.quizId).length === 1;
    navigate(
      isOnlyResult ? `/quiz/${tag.quizId}/result` : `/personas/${selectedPersona.id}/report`,
      { state: { from: '/personas' } },
    );
  };

  return (
    <SafeAreaLayout
      contentClassName="pt-4 sm:safe-area-top gap-3"
      footer={
        <FloatingDock
          activeTab="quiz"
          onSelect={(tabId) => navigate(DOCK_ROUTES[tabId] || '/explore')}
        />
      }
    >
      {/* Header */}
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-[27px] leading-tight text-ink">你的同頻宇宙</h1>
        <Text variant="sub" className="text-muted">
          20 種角色，收藏每一個真實的自己。
        </Text>
      </div>

      {/* Unlock Counter Row */}
      <div className="flex items-center gap-3 pt-1">
        <Chip variant="solid" size="md" className="h-[32px]">
          已解鎖 {unlockedIds.length} / {PERSONAS.length}
        </Chip>
        <Text variant="caption" className="text-hint">
          淡色角色完成對應測驗後解鎖
        </Text>
      </div>

      {resolvedStatus === 'loading' && (
        <div className="grid grid-cols-4 gap-2.5 pt-2 animate-pulse">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div key={idx} className="aspect-square rounded-[20px] bg-white/80" />
          ))}
        </div>
      )}

      {resolvedStatus === 'error' && (
        <Card className="py-10 flex flex-col items-center text-center gap-3 rounded-[24px]">
          <PersonaCanvas personaId="star" size={84} showDefaultOutfit={false} />
          <Heading level="h3">無法載入圖鑑進度</Heading>
          <Text variant="sub">{error || '請稍後再試'}</Text>
          <Button variant="primary" size="sm" onClick={() => reload()}>
            重新載入
          </Button>
        </Card>
      )}

      {/* 4-Column 20 Personas Grid */}
      {resolvedStatus === 'ready' && (
        <div className="grid grid-cols-4 gap-x-2.5 gap-y-3.5 pt-1">
          {PERSONAS.map((persona) => {
            const unlocked = unlockedIds.includes(persona.id);
            const tileBg = unlocked
              ? UNLOCKED_BG_BY_TONE[persona.tone] || 'bg-aurora'
              : 'bg-white/90';

            return (
              <button
                key={persona.id}
                type="button"
                onClick={() => setSelectedPersona(persona)}
                className="flex flex-col items-center gap-1.5 cursor-pointer group focus-visible:outline-2 focus-visible:outline-primary rounded-[20px]"
              >
                <div
                  className={[
                    'relative w-full aspect-square rounded-[20px] flex items-center justify-center transition-transform duration-150 group-hover:scale-[1.03]',
                    tileBg,
                  ].join(' ')}
                >
                  {unlocked && (
                    <span
                      aria-label="已解鎖"
                      className="absolute top-1.5 right-1.5 size-[18px] rounded-full bg-teal text-white inline-flex items-center justify-center shadow-xs"
                    >
                      <Icon name="check" size={11} />
                    </span>
                  )}
                  <PersonaCanvas
                    personaId={persona.id}
                    size={56}
                    showDefaultOutfit={false}
                    className={unlocked ? 'opacity-100' : 'opacity-45'}
                  />
                </div>
                <span
                  className={[
                    'text-caption text-center truncate w-full',
                    unlocked ? 'font-bold text-ink' : 'font-normal text-hint',
                  ].join(' ')}
                >
                  {persona.name}
                </span>
              </button>
            );
          })}
        </div>
      )}

      <Text variant="caption" className="text-hint text-center pt-2 pb-1">
        完成測驗，就能把角色帶進你的更衣室。
      </Text>

      {/* Persona Detail BottomSheet */}
      <BottomSheet
        open={Boolean(selectedPersona)}
        onClose={() => setSelectedPersona(null)}
        title={selectedPersona?.name}
        subtitle={
          selectedPersona
            ? `${selectedPersona.code} · ${selectedPersona.shapeName} · ${
                isSelectedUnlocked ? '已解鎖角色' : '尚未解鎖'
              }`
            : ''
        }
      >
        {selectedPersona && (
          <div className="flex flex-col items-center text-center gap-4 pt-2">
            <div className="size-[140px] rounded-[28px] bg-aurora flex items-center justify-center">
              <PersonaCanvas
                personaId={selectedPersona.id}
                size={112}
                showDefaultOutfit={false}
                className={isSelectedUnlocked ? 'opacity-100' : 'opacity-50'}
              />
            </div>
            <Text variant="sub" className="text-muted">
              {isSelectedUnlocked
                ? '你已解鎖此角色，可以帶進魔法更衣室自由搭配造型。'
                : '完成對應的價值觀心理測驗即可解鎖此角色。'}
            </Text>
            <Button
              variant="cta"
              fullWidth
              onClick={() => {
                setSelectedPersona(null);
                navigate(isSelectedUnlocked ? '/wardrobe' : '/quiz');
              }}
            >
              {isSelectedUnlocked ? '帶進魔法更衣室' : '前往心理測驗'}
            </Button>
            {isSelectedUnlocked && (
              <Button variant="secondary" size="lg" fullWidth onClick={handleViewReport}>
                看角色分析
              </Button>
            )}
          </div>
        )}
      </BottomSheet>
    </SafeAreaLayout>
  );
}

export default PersonasEncyclopediaPage;
