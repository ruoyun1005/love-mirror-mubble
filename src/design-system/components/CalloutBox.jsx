import React from 'react';

const TONE_CLASSES = {
  aurora: { box: 'bg-aurora', label: 'text-primary' },
  lavender: { box: 'bg-lavender', label: 'text-purple' },
  mint: { box: 'bg-mint', label: 'text-teal' },
  peach: { box: 'bg-peach', label: 'text-muted' },
  blue: { box: 'bg-blue', label: 'text-primary' },
  rose: { box: 'bg-rose', label: 'text-red' },
};

/**
 * Shared CalloutBox / Tag-specific Quote Block mapped from Figma (node 65:1194 - 65:1200):
 * - 16px radius, Aurora (#EEF2FF) bg by default, 12px horizontal padding
 * - Optional 11px Bold eyebrow label + 13px Regular Ink content
 */
export function CalloutBox({
  tone = 'aurora',
  label,
  className = '',
  children,
  ...props
}) {
  const styles = TONE_CLASSES[tone] || TONE_CLASSES.aurora;

  return (
    <div
      className={[
        'w-full rounded-input px-3.5 py-3 flex flex-col gap-1.5',
        styles.box,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {label && (
        <p className={['text-caption font-bold leading-[1.45]', styles.label].join(' ')}>
          {label}
        </p>
      )}
      <div className="text-sub font-normal text-ink leading-[1.45]">{children}</div>
    </div>
  );
}

export default CalloutBox;
