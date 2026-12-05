import React from 'react';

/**
 * Mobile-first page shell aligned to the Figma iPhone 18 Pro (402 × 874) spec:
 * - 59px top safe area, 34px bottom safe area
 * - 24px horizontal page gutter
 * - Optional sticky bottom dock slot
 */
export function SafeAreaLayout({
  children,
  footer = null,
  padded = true,
  className = '',
  contentClassName = '',
}) {
  return (
    <div
      className={[
        'min-h-dvh w-full max-w-[402px] mx-auto bg-canvas text-ink flex flex-col relative',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <main
        className={[
          'flex-1 flex flex-col safe-area-top',
          padded ? 'px-6' : '',
          footer ? 'pb-28' : 'safe-area-bottom',
          contentClassName,
        ]
          .filter(Boolean)
          .join(' ')}
      >
        {children}
      </main>

      {footer && (
        <div className="sticky bottom-0 left-0 right-0 z-40 px-5 pb-3 pt-2 safe-area-bottom pointer-events-none">
          <div className="pointer-events-auto">{footer}</div>
        </div>
      )}
    </div>
  );
}

export default SafeAreaLayout;
