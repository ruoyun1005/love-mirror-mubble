import React from 'react';
import { Icon } from './Icon';
import { Badge } from './Badge';

/**
 * Shared TopBar component mapped from Figma (node 65:878):
 * - Left: 18px Bold Ink title (or custom leading node)
 * - Right: Optional notification bell with unread count badge + extra action nodes
 */
export function TopBar({
  title,
  leading = null,
  unreadCount = 0,
  onNotificationClick,
  rightActions = null,
  className = '',
}) {
  return (
    <header
      className={['flex items-center justify-between gap-3 w-full min-h-[36px]', className]
        .filter(Boolean)
        .join(' ')}
    >
      <div className="flex items-center gap-2 min-w-0">
        {leading}
        {title && <h1 className="text-h3 font-bold text-ink truncate">{title}</h1>}
      </div>

      <div className="flex items-center gap-4 shrink-0">
        {typeof onNotificationClick === 'function' && (
          <button
            type="button"
            onClick={onNotificationClick}
            aria-label={unreadCount > 0 ? `通知，${unreadCount} 則未讀` : '通知'}
            className="relative inline-flex items-center justify-center size-8 rounded-pill cursor-pointer hover:bg-aurora transition-colors focus-visible:outline-2 focus-visible:outline-primary"
          >
            <Icon name="bell" size={24} />
            {unreadCount > 0 && (
              <Badge variant="unread" className="absolute -top-0.5 -right-0.5">
                {unreadCount > 99 ? '99+' : unreadCount}
              </Badge>
            )}
          </button>
        )}
        {rightActions}
      </div>
    </header>
  );
}

export default TopBar;
