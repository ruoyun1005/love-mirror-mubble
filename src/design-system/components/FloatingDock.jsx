import React from 'react';
import { Icon } from './Icon';
import { Badge } from './Badge';

export const DEFAULT_DOCK_TABS = [
  { id: 'quiz', label: '測驗', icon: 'quiz' },
  { id: 'chat', label: '聊天', icon: 'chat' },
  { id: 'explore', label: '探索', icon: 'home', elevated: true },
  { id: 'wardrobe', label: '更衣室', icon: 'shirt' },
  { id: 'profile', label: '我的', icon: 'user' },
];

/**
 * Shared Floating Glass Dock mapped from Figma (node 98:2597):
 * - 68px height, 34px pill radius, rgba(255,255,255,0.94) surface + dock shadow
 * - 5 tabs with elevated 66px Primary circular center action button + 4px white border
 */
export function FloatingDock({
  activeTab = 'explore',
  onSelect,
  tabs = DEFAULT_DOCK_TABS,
  unreadCounts = {},
  className = '',
}) {
  return (
    <nav
      aria-label="主要導覽"
      className={[
        'bg-white/94 backdrop-blur-md shadow-dock flex items-center justify-between gap-1 h-[68px] px-2.5 rounded-[34px] w-full',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        const badgeCount = unreadCounts[tab.id];

        if (tab.elevated) {
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelect?.(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className="relative flex-1 flex flex-col items-center justify-end h-[68px] pb-1.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-primary rounded-pill"
            >
              <span
                className={[
                  'absolute -top-[21px] left-1/2 -translate-x-1/2 size-[66px] rounded-full border-4 border-white flex items-center justify-center transition-all duration-150',
                  isActive
                    ? 'bg-primary shadow-dock-center scale-100'
                    : 'bg-primary/90 shadow-dock-center hover:bg-primary hover:scale-105',
                ].join(' ')}
              >
                <Icon name={tab.icon} size={26} />
              </span>
              <span
                className={[
                  'text-caption leading-none whitespace-nowrap',
                  isActive ? 'text-primary font-bold' : 'text-hint font-medium',
                ].join(' ')}
              >
                {tab.label}
              </span>
            </button>
          );
        }

        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onSelect?.(tab.id)}
            aria-current={isActive ? 'page' : undefined}
            className="relative flex-1 flex flex-col items-center justify-center gap-1 h-[68px] cursor-pointer transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-primary rounded-pill"
          >
            <span className="relative inline-flex items-center justify-center">
              <Icon
                name={tab.icon}
                size={24}
                className={isActive ? 'opacity-100' : 'opacity-80'}
              />
              {badgeCount > 0 && (
                <Badge variant="unread" className="absolute -top-1.5 -right-2.5">
                  {badgeCount > 99 ? '99+' : badgeCount}
                </Badge>
              )}
            </span>
            <span
              className={[
                'text-caption leading-none whitespace-nowrap',
                isActive ? 'text-primary font-bold' : 'text-hint font-medium',
              ].join(' ')}
            >
              {tab.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}

export default FloatingDock;
