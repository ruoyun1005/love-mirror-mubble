import React, { useId } from 'react';
import { Icon } from './Icon';

/**
 * Shared Select component aligned with Input design tokens (nodes 65:828, 65:840):
 * - Label: 12px Regular #4B5563
 * - Field: 50px height, 16px radius, #FFFFFF bg, 1px #E5E7EB border, 15px text
 */
export function Select({
  id,
  label,
  options = [],
  value,
  onChange,
  error,
  hint,
  disabled = false,
  className = '',
  selectClassName = '',
  ...props
}) {
  const generatedId = useId();
  const selectId = id || generatedId;

  return (
    <div className={['flex flex-col gap-1.5 w-full', className].filter(Boolean).join(' ')}>
      {label && (
        <label htmlFor={selectId} className="text-label text-muted font-normal">
          {label}
        </label>
      )}

      <div
        className={[
          'relative flex items-center min-h-[50px] rounded-input bg-white border transition-all duration-150',
          error
            ? 'border-red focus-within:ring-2 focus-within:ring-red/20'
            : 'border-line focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15',
          disabled ? 'bg-canvas opacity-60 cursor-not-allowed' : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <select
          id={selectId}
          value={value}
          onChange={onChange}
          disabled={disabled}
          aria-invalid={Boolean(error) || undefined}
          className={[
            'w-full h-full min-h-[48px] appearance-none bg-transparent pl-4 pr-10 text-body text-ink outline-none cursor-pointer',
            'disabled:cursor-not-allowed',
            selectClassName,
          ]
            .filter(Boolean)
            .join(' ')}
          {...props}
        >
          {options.map((opt) => {
            const optionValue = typeof opt === 'string' ? opt : opt.value;
            const optionLabel = typeof opt === 'string' ? opt : opt.label;
            return (
              <option key={optionValue} value={optionValue}>
                {optionLabel}
              </option>
            );
          })}
        </select>

        <span className="pointer-events-none absolute right-3.5 inline-flex items-center text-hint">
          <Icon name="chevronDown" size={16} />
        </span>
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

export default Select;
