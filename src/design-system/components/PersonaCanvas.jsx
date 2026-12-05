import React from 'react';
import { getPersonaById } from '../data/personas';

/**
 * Shared 1:1 Paper-Doll Persona Canvas (共用紙娃娃畫布)
 * Strictly follows Figma z-index layering spec (node 65:339):
 *   背景 (z-0) < 身體 (z-10) < 下身 (z-20) < 上衣 (z-30) < 臉部 (z-40) < 帽子 (z-50) < 手持物品 (z-60)
 *
 * All layers share the same 1:1 transparent coordinate frame so wardrobe assets stack cleanly.
 */
export function PersonaCanvas({
  personaId = 'cookie',
  size = 130,
  showDefaultOutfit = true,
  layers = {},
  alt,
  className = '',
  style = {},
  ...props
}) {
  const persona = getPersonaById(personaId);
  const resolvedTop =
    layers.top !== undefined ? layers.top : showDefaultOutfit ? persona.defaultTop : null;
  const dimension = typeof size === 'number' ? `${size}px` : size;

  const renderOverlay = (src, zClass, layerLabel) => {
    if (!src) return null;
    if (React.isValidElement(src)) {
      return <div className={`persona-layer ${zClass}`}>{src}</div>;
    }
    return (
      <div className={`persona-layer ${zClass}`} data-layer={layerLabel}>
        <img
          src={src}
          alt=""
          aria-hidden="true"
          className="block size-full object-contain max-w-none"
        />
      </div>
    );
  };

  return (
    <div
      role="img"
      aria-label={alt || `${persona.name} (${persona.id})`}
      className={['persona-canvas shrink-0', className].filter(Boolean).join(' ')}
      style={{ width: dimension, height: dimension, ...style }}
      data-persona={persona.id}
      {...props}
    >
      {/* Layer 1: 背景 */}
      {renderOverlay(layers.background, 'z-0', 'background')}

      {/* Layer 2: 身體 */}
      <div className="persona-layer z-10" data-layer="body">
        <div className="absolute" style={persona.bodyInset}>
          <img
            src={persona.src}
            alt=""
            aria-hidden="true"
            className="block size-full object-contain max-w-none"
          />
        </div>
      </div>

      {/* Layer 3: 下身 */}
      {renderOverlay(layers.bottom, 'z-20', 'bottom')}

      {/* Layer 4: 上衣 */}
      {renderOverlay(resolvedTop, 'z-30', 'top')}

      {/* Layer 5: 臉部 */}
      {renderOverlay(layers.face, 'z-40', 'face')}

      {/* Layer 6: 帽子 */}
      {renderOverlay(layers.hat, 'z-50', 'hat')}

      {/* Layer 7: 手持物品 */}
      {renderOverlay(layers.handheld, 'z-60', 'handheld')}
    </div>
  );
}

export default PersonaCanvas;
