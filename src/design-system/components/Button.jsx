import React from 'react';

const VARIANT_CLASSES = {
  primary:
    'bg-primary text-white hover:bg-primary-hover active:bg-primary-active shadow-none hover:shadow-primary',
  secondary:
    'bg-white text-primary border border-line hover:bg-aurora active:bg-lavender/50',
  ghost:
    'bg-transparent text-primary hover:bg-aurora active:bg-lavender/50',
  danger:
    'bg-red text-white hover:bg-red-hover active:opacity-90',
  icon:
    'bg-white text-ink border border-line/60 hover:bg-aurora active:scale-95 rounded-pill shadow-card',
};

const SIZE_CLASSES = {
  md: 'h-[52px] px-5 text-body rounded-button gap-2',
  sm: 'h-[40px] px-4 text-sub rounded-input gap-1.5',
  icon: 'size-[52px] p-0 rounded-pill',
  iconSm: 'size-[40px] p-0 rounded-pill',
};

/**
 * Shared Button component mapped from Figma:
 * - Button / Primary (node 65:332): 52px height, 18px radius, #4F46E5 bg, 15px Bold white text
 * - Button / Secondary (node 65:334): 52px height, 18px radius, #FFFFFF bg, 1px #E5E7EB border, 15px Bold #4F46E5 text
 * - Circular Icon Button (node 65:959): 52px circle, #FFFFFF bg
 */
export function Button({
  variant = 'primary',
  size,
  fullWidth = false,
  loading = false,
  disabled = false,
  leftIcon = null,
  rightIcon = null,
  type = 'button',
  className = '',
  children,
  ...props
}) {
  const resolvedSize = size || (variant === 'icon' ? 'icon' : 'md');
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={[
        'inline-flex items-center justify-center font-bold whitespace-nowrap select-none transition-all duration-150 cursor-pointer',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
        'disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none',
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary,
        SIZE_CLASSES[resolvedSize] || SIZE_CLASSES.md,
        fullWidth ? 'w-full' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {loading ? (
        <span
          aria-hidden="true"
          className="size-4 rounded-full border-2 border-current border-t-transparent animate-spin shrink-0"
        />
      ) : (
        leftIcon && <span className="inline-flex shrink-0">{leftIcon}</span>
      )}
      {children}
      {!loading && rightIcon && <span className="inline-flex shrink-0">{rightIcon}</span>}
    </button>
  );
}

export default Button;
