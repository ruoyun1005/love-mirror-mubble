import React, { useId } from 'react';

/**
 * Shared Input component mapped from Figma (nodes 65:750, 65:758):
 * - Label: 12px Regular #4B5563
 * - Field: 50px height, 16px radius, #FFFFFF bg, 1px #E5E7EB border, 15px text / #6B7280 placeholder
 * - States: default, focus (Primary border & ring), error (Red border & text), disabled
 */
export function Input({
  id,
  label,
  hint,
  error,
  maxLength,
  showCount = false,
  leftAdornment = null,
  rightAdornment = null,
  value,
  disabled = false,
  className = '',
  inputClassName = '',
  ...props
}) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const currentLength = typeof value === 'string' ? value.length : 0;

  return (
    <div className={['flex flex-col gap-1.5 w-full', className].filter(Boolean).join(' ')}>
      {(label || (showCount && maxLength)) && (
        <div className="flex items-center justify-between gap-2">
          {label && (
            <label htmlFor={inputId} className="text-label text-muted font-normal">
              {label}
            </label>
          )}
          {showCount && maxLength && (
            <span className="text-micro text-hint tabular-nums">
              {currentLength}/{maxLength}
            </span>
          )}
        </div>
      )}

      <div
        className={[
          'flex items-center gap-2 min-h-[50px] px-4 rounded-input bg-white border transition-all duration-150',
          error
            ? 'border-red focus-within:ring-2 focus-within:ring-red/20'
            : 'border-line focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15',
          disabled ? 'bg-canvas opacity-60 cursor-not-allowed' : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        {leftAdornment && <span className="inline-flex shrink-0 text-hint">{leftAdornment}</span>}
        <input
          id={inputId}
          value={value}
          maxLength={maxLength}
          disabled={disabled}
          aria-invalid={Boolean(error) || undefined}
          className={[
            'w-full bg-transparent text-body text-ink placeholder:text-hint outline-none',
            'disabled:cursor-not-allowed',
            inputClassName,
          ]
            .filter(Boolean)
            .join(' ')}
          {...props}
        />
        {rightAdornment && <span className="inline-flex shrink-0 text-hint">{rightAdornment}</span>}
      </div>

      {error ? (
        <p role="alert" className="text-caption text-red">
          {error}
        </p>
      ) : hint ? (
        <p className="text-micro text-hint">{hint}</p>
      ) : null}
    </div>
  );
}

export default Input;
