import React from 'react';
import { PersonaCanvas } from './PersonaCanvas';
import { getPersonaById } from '../data/personas';

const TONE_BG_CLASSES = {
  mint: 'bg-mint',
  peach: 'bg-peach',
  lavender: 'bg-lavender',
  blue: 'bg-blue',
  rose: 'bg-rose',
  aurora: 'bg-aurora',
};

const SIZE_MAP = {
  sm: 48,
  md: 64,
  lg: 84,
};

/**
 * Shared PersonaAvatar with circular pastel backdrop mapped from Figma (nodes 65:1180, 65:1213):
 * - Automatically inherits the persona's default pastel tone if `tone` is omitted
 * - Renders PersonaCanvas centered above a 87.5% circular pastel badge
 */
export function PersonaAvatar({
  personaId = 'cookie',
  size = 'md',
  tone,
  showDefaultOutfit = true,
  layers,
  className = '',
  ...props
}) {
  const persona = getPersonaById(personaId);
  const resolvedSize = typeof size === 'number' ? size : SIZE_MAP[size] || SIZE_MAP.md;
  const resolvedTone = tone || persona.tone || 'aurora';
  const circleSize = Math.round(resolvedSize * 0.875);

  return (
    <div
      className={['relative inline-flex items-center justify-center shrink-0', className]
        .filter(Boolean)
        .join(' ')}
      style={{ width: resolvedSize, height: resolvedSize }}
      {...props}
    >
      <div
        aria-hidden="true"
        className={[
          'absolute rounded-pill pointer-events-none',
          TONE_BG_CLASSES[resolvedTone] || TONE_BG_CLASSES.aurora,
        ].join(' ')}
        style={{ width: circleSize, height: circleSize }}
      />
      <PersonaCanvas
        personaId={personaId}
        size={resolvedSize}
        showDefaultOutfit={showDefaultOutfit}
        layers={layers}
        className="relative z-10"
      />
    </div>
  );
}

export default PersonaAvatar;
