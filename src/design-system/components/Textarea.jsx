import React, { useId } from 'react';

/**
 * Shared multi-line Textarea component mapped from Figma (node 65:1129 - 65:1136):
 * - 20px radius, min-height 134px, White bg, 1.5px border (Primary when active/focused, Line idle, Red error)
 * - Optional inner helper text (11px Hint) and external bottom-right character counter (e.g. 31 / 100)
 */
export function Textarea({
  id,
  label,
  value = '',
  onChange,
  placeholder,
  maxLength,
  showCount = false,
  innerHint,
  error,
  active = false,
  rows = 3,
  disabled = false,
  className = '',
  textareaClassName = '',
  ...props
}) {
  const generatedId = useId();
  const textareaId = id || generatedId;
  const currentLength = typeof value === 'string' ? value.length : 0;

  return (
    <div className={['flex flex-col gap-1.5 w-full', className].filter(Boolean).join(' ')}>
      {label && (
        <label htmlFor={textareaId} className="text-label text-muted font-normal">
          {label}
        </label>
      )}

      <div
        className={[
          'flex flex-col justify-between min-h-[134px] p-4 rounded-textarea bg-white border-[1.5px] transition-all duration-150',
          error
            ? 'border-red focus-within:ring-2 focus-within:ring-red/20'
            : active
              ? 'border-primary focus-within:ring-2 focus-within:ring-primary/15'
              : 'border-line focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15',
          disabled ? 'bg-canvas opacity-60 cursor-not-allowed' : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <textarea
          id={textareaId}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          maxLength={maxLength}
          rows={rows}
          disabled={disabled}
          aria-invalid={Boolean(error) || undefined}
          className={[
            'w-full resize-none bg-transparent text-body text-ink placeholder:text-hint outline-none leading-[1.45]',
            'disabled:cursor-not-allowed',
            textareaClassName,
          ]
            .filter(Boolean)
            .join(' ')}
          {...props}
        />

        {innerHint && (
          <p className="pt-3 text-caption font-normal text-hint">{innerHint}</p>
        )}
      </div>

      {(error || (showCount && maxLength)) && (
        <div className="flex items-center justify-between gap-2 min-h-[16px]">
          {error ? (
            <p role="alert" className="text-caption text-red">
              {error}
            </p>
          ) : (
            <span />
          )}
          {showCount && maxLength && (
            <span className="text-caption text-hint tabular-nums">
              {currentLength} / {maxLength}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export default Textarea;
