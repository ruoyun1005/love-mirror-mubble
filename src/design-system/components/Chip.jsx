import React from 'react';

const TONE_CLASSES = {
  selected: 'bg-aurora text-primary',
  solid: 'bg-primary text-white',
  default: 'bg-white text-muted border border-line/70 hover:bg-aurora/60',
  lavender: 'bg-lavender text-purple',
  peach: 'bg-peach text-muted',
  blue: 'bg-blue text-muted',
  mint: 'bg-mint text-teal',
  rose: 'bg-rose text-red',
};

const SIZE_CLASSES = {
  md: 'h-[36px] px-4 text-sub gap-2',
  sm: 'h-[30px] px-3 text-caption gap-1.5',
};

/**
 * Shared Chip component mapped from Figma:
 * - Chip / Selected (node 65:336): 36px height, 100px pill radius, #EEF2FF bg, 13px Bold #4F46E5 text
 * - Compact Filter & Personality Tag Chips (nodes 65:918, 65:948): 30px height, 11px Bold text
 */
export function Chip({
  variant,
  selected = false,
  size = 'md',
  disabled = false,
  leftIcon = null,
  onClick,
  className = '',
  children,
  ...props
}) {
  const resolvedVariant = variant || (selected ? 'selected' : 'default');
  const isInteractive = typeof onClick === 'function';
  const Component = isInteractive ? 'button' : 'span';

  return (
    <Component
      type={isInteractive ? 'button' : undefined}
      disabled={isInteractive ? disabled : undefined}
      aria-pressed={isInteractive ? selected : undefined}
      onClick={onClick}
      className={[
        'inline-flex items-center justify-center rounded-pill font-bold whitespace-nowrap transition-colors duration-150',
        isInteractive
          ? 'cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50 disabled:cursor-not-allowed'
          : '',
        TONE_CLASSES[resolvedVariant] || TONE_CLASSES.default,
        SIZE_CLASSES[size] || SIZE_CLASSES.md,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {leftIcon && <span className="inline-flex shrink-0">{leftIcon}</span>}
      {children}
    </Component>
  );
}

export default Chip;
