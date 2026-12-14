import React from 'react';

const STAGE_BG_CLASSES = {
  'rose-pink': 'bg-stage-rose-pink',
  'lavender-rose': 'bg-stage-lavender-rose',
  lavender: 'bg-lavender',
  blue: 'bg-blue',
  peach: 'bg-peach',
  mint: 'bg-mint',
  rose: 'bg-rose',
  aurora: 'bg-aurora-field',
};

/**
 * Shared Card component mapped from Figma:
 * - "24px 卡片圓角" (node 65:338, 65:927): White surface, 24px radius, subtle card shadow
 */
export function Card({
  padding = 'md',
  interactive = false,
  className = '',
  children,
  ...props
}) {
  const paddingClasses = {
    none: 'p-0',
    sm: 'p-4',
    md: 'p-5',
    lg: 'p-6',
  };

  return (
    <div
      className={[
        'bg-white rounded-card shadow-card overflow-hidden',
        interactive ? 'transition-shadow duration-200 hover:shadow-card-hover cursor-pointer' : '',
        paddingClasses[padding] ?? paddingClasses.md,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {children}
    </div>
  );
}

/**
 * Avatar presentation stage inside a Card (node 65:929):
 * Pastel background + centered soft white halo + optional top-right badge slot
 */
export function CardStage({
  tone = 'lavender',
  showHalo = true,
  leadingBadge = null,
  badge = null,
  className = '',
  children,
  ...props
}) {
  return (
    <div
      className={[
        'relative flex items-center justify-center min-h-[196px] overflow-hidden rounded-t-card',
        STAGE_BG_CLASSES[tone] || STAGE_BG_CLASSES.lavender,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {showHalo && (
        <div
          aria-hidden="true"
          className="absolute size-[158px] rounded-pill bg-white/45 pointer-events-none"
        />
      )}
      <div className="relative z-10 flex items-center justify-center">{children}</div>
      {leadingBadge && <div className="absolute top-4 left-4 z-20">{leadingBadge}</div>}
      {badge && <div className="absolute top-4 right-4 z-20">{badge}</div>}
    </div>
  );
}

const BANNER_TONE_CLASSES = {
  aurora: 'bg-aurora hover:bg-lavender/70 rounded-button',
  lavender: 'bg-lavender hover:bg-lavender/80 rounded-input',
  blue: 'bg-blue hover:bg-blue/80 rounded-input',
  mint: 'bg-mint hover:bg-mint/80 rounded-input',
  peach: 'bg-peach hover:bg-peach/80 rounded-input',
  rose: 'bg-rose hover:bg-rose/80 rounded-input',
};

/**
 * Compact Banner / Context Card (nodes 65:904, 65:1116):
 * - tone="aurora" (default): 18px radius, Aurora (#EEF2FF) bg (Quiz invitation)
 * - tone="lavender": 16px radius, Lavender (#EDE9FE) bg (Recipient context card)
 */
export function BannerCard({
  tone = 'aurora',
  onClick,
  leading = null,
  trailing = null,
  className = '',
  children,
  ...props
}) {
  const isInteractive = typeof onClick === 'function';
  const Component = isInteractive ? 'button' : 'div';
  const toneClass = BANNER_TONE_CLASSES[tone] || BANNER_TONE_CLASSES.aurora;

  return (
    <Component
      type={isInteractive ? 'button' : undefined}
      onClick={onClick}
      className={[
        'w-full flex items-center gap-2 p-2 pr-4 text-left',
        toneClass.split(' ')[0],
        toneClass.split(' ')[2],
        isInteractive
          ? `cursor-pointer transition-colors duration-150 ${toneClass.split(' ')[1]} focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary`
          : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {leading && <div className="shrink-0">{leading}</div>}
      <div className="min-w-0 flex-1">{children}</div>
      {trailing && <div className="shrink-0">{trailing}</div>}
    </Component>
  );
}

export default Card;
