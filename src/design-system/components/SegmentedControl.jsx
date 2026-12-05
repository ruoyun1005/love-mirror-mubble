import React from 'react';

/**
 * Shared SegmentedControl (pill tabs) mapped from Figma (node 65:1164 - 65:1173):
 * - Track: 46px min-height, Aurora (#EEF2FF) bg, 100px pill radius, 4px padding
 * - Active segment: 38px height, White bg, 100px pill radius, 13px Bold Primary text
 * - Inactive segment: 13px Regular Muted text
 */
export function SegmentedControl({
  options = [],
  value,
  onChange,
  disabled = false,
  ariaLabel = '分頁切換',
  className = '',
}) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={[
        'w-full min-h-[46px] p-1 rounded-pill bg-aurora flex items-center gap-1',
        disabled ? 'opacity-60 pointer-events-none' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {options.map((option) => {
        const isActive = option.id === value;
        return (
          <button
            key={option.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            disabled={disabled || option.disabled}
            onClick={() => onChange?.(option.id)}
            className={[
              'flex-1 min-h-[38px] px-3 rounded-pill inline-flex items-center justify-center gap-1.5 text-sub whitespace-nowrap transition-all duration-150 cursor-pointer',
              'focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              isActive
                ? 'bg-white text-primary font-bold shadow-card'
                : 'bg-transparent text-muted font-normal hover:text-ink',
            ].join(' ')}
          >
            <span>{option.label}</span>
            {option.count !== undefined && option.count !== null && (
              <span className="tabular-nums">{option.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export default SegmentedControl;
