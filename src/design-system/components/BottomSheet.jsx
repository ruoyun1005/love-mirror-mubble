import React, { useEffect } from 'react';

/**
 * Shared BottomSheet modal component mapped from Figma (node 65:1094 - 65:1097):
 * - Dimmed backdrop: Ink at 24% opacity
 * - Sheet surface: Canvas (#F8F9FC), 32px top border-radius, 24px horizontal padding
 * - Top drag handle: 48px × 5px Line (#E5E7EB) pill
 * - Supports Escape key & backdrop click dismissal
 */
export function BottomSheet({
  open = false,
  onClose,
  title,
  subtitle,
  showHandle = true,
  closeOnBackdrop = true,
  className = '',
  children,
}) {
  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={typeof title === 'string' ? title : '彈出視窗'}
      className="fixed inset-0 z-50 flex items-end justify-center"
    >
      {/* Dimmed Backdrop */}
      <div
        aria-hidden="true"
        onClick={() => {
          if (closeOnBackdrop) onClose?.();
        }}
        className="absolute inset-0 bg-ink/24 transition-opacity"
      />

      {/* Sheet Panel */}
      <div
        className={[
          'relative z-10 w-full max-w-[402px] max-h-[88dvh] overflow-y-auto',
          'bg-canvas rounded-t-sheet px-6 pt-2.5 pb-6 safe-area-bottom shadow-float',
          'flex flex-col gap-3',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
      >
        {showHandle && (
          <div className="flex justify-center pb-1">
            <button
              type="button"
              onClick={onClose}
              aria-label="關閉視窗"
              className="w-12 h-[5px] rounded-pill bg-line hover:bg-hint/40 transition-colors cursor-pointer"
            />
          </div>
        )}

        {(title || subtitle) && (
          <div className="flex flex-col gap-1 pt-1">
            {title && (
              <h2 className="text-sheet font-bold text-ink leading-[1.45]">{title}</h2>
            )}
            {subtitle && (
              <p className="text-sub font-normal text-muted leading-[1.45]">{subtitle}</p>
            )}
          </div>
        )}

        {children}
      </div>
    </div>
  );
}

export default BottomSheet;
