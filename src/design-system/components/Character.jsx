import React from 'react';
import anchorsData from '../data/anchors.json';
import { PERSONAS, getPersonaById } from '../data/personas';
import { getAccessory } from '../data/wardrobe';

const ANCHOR_ID_TO_PERSONA_ID = {
  arch: 'cookie',
  venn: 'ladybug',
  cloud: 'star',
  pebbles: 'green-apple',
  square: 'octopus',
  halves: 'cheese-wedge',
  house: 'bear',
  pill: 'arrow',
  shield: 'squirrel',
  flower: 'peach',
  triangle: 'cube',
  diamond: 'sun',
  chain: 'capybara',
  peak: 'rocket',
  pebble: 'avocado',
  squiggle: 'crab',
  dot: 'bluebird',
  heart: 'heart',
  fan: 'crescent-moon',
  star4: 'fox',
};

const PERSONA_ID_TO_ANCHOR_ID = Object.fromEntries(
  Object.entries(ANCHOR_ID_TO_PERSONA_ID).map(([anchorId, personaId]) => [personaId, anchorId]),
);

const CHARACTER_ANCHOR_MAP = Object.fromEntries(
  anchorsData.characters.map((ch) => [ch.id, ch]),
);

function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}

function resolveCharacter(id) {
  const anchorId = CHARACTER_ANCHOR_MAP[id] ? id : PERSONA_ID_TO_ANCHOR_ID[id] || 'pebbles';
  const anchorRecord = CHARACTER_ANCHOR_MAP[anchorId] || anchorsData.characters[3];
  const personaId = ANCHOR_ID_TO_PERSONA_ID[anchorId] || PERSONAS[3].id;
  const persona = getPersonaById(personaId);
  return { anchorRecord, persona };
}

/**
 * Normalize outfit input: supports:
 * - object: { hat, flower, eyes, neck, socks, shoes, hand, feetItem }
 * - array of accessory IDs / names: ['beret', 'coffee']
 * - array of { slot, itemId } objects: [{ slot: 'hat', itemId: 'beret' }]
 */
function normalizeOutfit(outfit) {
  if (!outfit) return {};
  if (Array.isArray(outfit)) {
    const result = {};
    for (const entry of outfit) {
      if (entry && typeof entry === 'object') {
        const acc = getAccessory(entry.itemId || entry.id);
        const slotKey = entry.slot || acc?.outfitKey;
        if (acc && slotKey) {
          result[slotKey] = acc;
        }
      } else {
        const acc = getAccessory(entry);
        if (acc && acc.outfitKey) {
          result[acc.outfitKey] = acc;
        }
      }
    }
    return result;
  }
  const result = {};
  for (const [key, val] of Object.entries(outfit)) {
    const acc = typeof val === 'string' ? getAccessory(val) : val;
    if (acc) {
      result[key] = acc;
    }
  }
  return result;
}

/**
 * Renders a single accessory art box centred on its pivot (0, 0).
 * Coordinates are in 0–200 character canvas space, scaled by `scaleFactor = size / 200`.
 */
function AccessoryBox({ item, x, y, scaleX = 1, scaleY = 1, rotate = 0, s, zClass }) {
  if (!item) return null;
  const w = item.boxW * s;
  const h = item.boxH * s;
  const left = x * s;
  const top = y * s;

  const transforms = [`translate(-50%, -50%)`];
  if (rotate) transforms.push(`rotate(${rotate}deg)`);
  if (scaleX !== 1 || scaleY !== 1) transforms.push(`scale(${scaleX}, ${scaleY})`);

  return (
    <div
      aria-hidden="true"
      className={`absolute pointer-events-none ${zClass}`}
      style={{
        left: `${left}px`,
        top: `${top}px`,
        width: `${w}px`,
        height: `${h}px`,
        transform: transforms.join(' '),
        transformOrigin: 'center center',
      }}
    >
      {item.layers ? (
        item.layers.map((layer, idx) => (
          <div
            key={idx}
            className="absolute flex items-center justify-center"
            style={{ inset: layer.inset }}
          >
            <img
              src={layer.src}
              alt=""
              className="block size-full max-w-none object-contain"
              style={layer.rotate ? { transform: `rotate(${layer.rotate}deg)` } : undefined}
            />
          </div>
        ))
      ) : (
        <div
          className="absolute flex items-center justify-center"
          style={{ inset: item.inset || '0%' }}
        >
          <img
            src={item.src}
            alt=""
            className="block size-full max-w-none object-contain"
            style={item.artRotate ? { transform: `rotate(${item.artRotate}deg)` } : undefined}
          />
        </div>
      )}
    </div>
  );
}

/**
 * Shared <Character id outfit size /> component driven strictly by anchors.json.
 * - Coordinate space: 0–200 character SVG viewBox multiplied by (size / 200).
 * - Layers (bottom -> top per rules.layers):
 *   手腳線 (z-0) → 襪子 (z-10) → 鞋子 (z-20) → 腳下道具 (z-30) → 身體 (z-40)
 *   → 圍巾 (z-50) → 眼鏡 (z-60) → 帽子 (z-70) → 頭花 (z-80) → 手持物 (z-90) → 手 (z-100)
 */
export function Character({
  id = 'pebbles',
  outfit = null,
  size = 150,
  showLimbs = 'auto',
  className = '',
  style = {},
  alt,
  ...props
}) {
  const { anchorRecord, persona } = resolveCharacter(id);
  const { anchors } = anchorRecord;
  const slots = normalizeOutfit(outfit);
  const s = size / 200;

  // --- Hat (head slot) ---
  const hat = slots.hat;
  const hatScale = hat
    ? clamp(anchors.head.width / (hat.refWidth || 60), 0.85, 1.3)
    : 1;

  // --- Flower (flower slot) ---
  const flower = slots.flower;

  // --- Glasses (eyes slot) ---
  const eyes = slots.eyes;
  const eyesScale = anchors.eyes.scale ?? 1;

  // --- Scarf (neck slot, stretch width to x2 - x1; art drawn 80 wide) ---
  const neck = slots.neck;
  const neckMidX = (anchors.neck.x1 + anchors.neck.x2) / 2;
  const neckScaleX = (anchors.neck.x2 - anchors.neck.x1) / 80;

  // --- Feet (socks below shoes, footL horizontally mirrored) ---
  const socks = slots.socks;
  const shoes = slots.shoes;

  // --- Feet Item (surfboard: midpoint of footL & footR, down by drop=5) ---
  const feetItem = slots.feetItem;
  const feetMidX = (anchors.footL.x + anchors.footR.x) / 2;
  const feetMidY = (anchors.footL.y + anchors.footR.y) / 2 + (feetItem?.drop ?? 5);

  // --- Handheld item + handMinY clamp ---
  const handItem = slots.hand;
  const handMinY = anchors.handMinY ?? anchors.eyes.y + 10;

  let handCenterX = anchors.handR.x;
  let handCenterY = anchors.handR.y;
  let gripLeftPos = null;
  let gripRightPos = null;

  if (handItem) {
    if (handItem.mode === 'left') {
      handCenterX = anchors.handL.x;
      handCenterY = anchors.handL.y;
    } else if (handItem.mode === 'both') {
      handCenterX = (anchors.handL.x + anchors.handR.x) / 2;
      handCenterY = Math.max(anchors.handL.y, anchors.handR.y);
    } else {
      handCenterX = anchors.handR.x;
      handCenterY = anchors.handR.y;
    }

    // Calculate candidate grip Y coordinates and clamp whole item down if any grip < handMinY
    const gripYs = [];
    if (handItem.gripL) gripYs.push(handCenterY + handItem.gripL[1]);
    if (handItem.gripR) gripYs.push(handCenterY + handItem.gripR[1]);
    if (gripYs.length === 0) gripYs.push(handCenterY);

    const minGripY = Math.min(...gripYs);
    if (minGripY < handMinY) {
      handCenterY += handMinY - minGripY;
    }

    if (handItem.gripL) {
      gripLeftPos = {
        x: handCenterX + handItem.gripL[0],
        y: handCenterY + handItem.gripL[1],
      };
    }
    if (handItem.gripR) {
      gripRightPos = {
        x: handCenterX + handItem.gripR[0],
        y: handCenterY + handItem.gripR[1],
      };
    }
  }

  const bodyMidX = (anchors.shoulderL.x + anchors.shoulderR.x) / 2;
  if (gripLeftPos && gripRightPos && gripLeftPos.x > bodyMidX) gripLeftPos = null;

  const hasFootWear = Boolean(socks || shoes || feetItem);
  const hasHandProp = Boolean(handItem);
  const renderArms = showLimbs === true || (showLimbs === 'auto' && hasHandProp);
  const renderLegs = showLimbs === true || (showLimbs === 'auto' && hasFootWear);

  const armEndL = gripLeftPos || anchors.handL;
  const armEndR = gripRightPos || anchors.handR;

  const leftArmInFront = Boolean(gripLeftPos) && armEndL.x > anchors.shoulderL.x;
  const rightArmInFront = Boolean(gripRightPos) && armEndR.x < anchors.shoulderR.x;
  const armPath = (shoulder, end, inFront, outward) => {
    if (!inFront) return `M ${shoulder.x} ${shoulder.y} L ${end.x} ${end.y}`;
    const elbowX = shoulder.x + outward * 14;
    const elbowY = Math.max(end.y, shoulder.y + 12);
    return `M ${shoulder.x} ${shoulder.y} Q ${elbowX} ${elbowY} ${end.x} ${end.y}`;
  };
  const arms = renderArms
    ? [
        { key: 'L', inFront: leftArmInFront, d: armPath(anchors.shoulderL, armEndL, leftArmInFront, -1) },
        { key: 'R', inFront: rightArmInFront, d: armPath(anchors.shoulderR, armEndR, rightArmInFront, 1) },
      ]
    : [];
  const renderArm = (arm) => (
    <path key={arm.key} d={arm.d} fill="none" stroke="#111827" strokeWidth="4.2" strokeLinecap="round" />
  );

  return (
    <div
      role="img"
      aria-label={alt || `${anchorRecord.persona} (${anchorRecord.name})`}
      className={['relative shrink-0 select-none', className].filter(Boolean).join(' ')}
      style={{ width: `${size}px`, height: `${size}px`, ...style }}
      data-character={anchorRecord.id}
      {...props}
    >
      {/* Layer 1 (z-0): 手腳線 */}
      {(renderArms || renderLegs) && (
        <svg
          aria-hidden="true"
          viewBox="0 0 200 200"
          className="absolute inset-0 size-full overflow-visible pointer-events-none z-0"
        >
          {arms.filter((arm) => !arm.inFront).map(renderArm)}
          {renderLegs && (
            <>
              <line
                x1={anchors.hipL.x}
                y1={anchors.hipL.y}
                x2={anchors.footL.x}
                y2={anchors.footL.y}
                stroke="#111827"
                strokeWidth="4.2"
                strokeLinecap="round"
              />
              <line
                x1={anchors.hipR.x}
                y1={anchors.hipR.y}
                x2={anchors.footR.x}
                y2={anchors.footR.y}
                stroke="#111827"
                strokeWidth="4.2"
                strokeLinecap="round"
              />
            </>
          )}
        </svg>
      )}

      {/* Layer 2 (z-10): 襪子 (footR normal, footL mirrored) */}
      {socks && (
        <>
          <AccessoryBox
            item={socks}
            x={anchors.footR.x}
            y={anchors.footR.y}
            s={s}
            zClass="z-10"
          />
          <AccessoryBox
            item={socks}
            x={anchors.footL.x}
            y={anchors.footL.y}
            scaleX={-1}
            s={s}
            zClass="z-10"
          />
        </>
      )}

      {/* Layer 3 (z-20): 鞋子 (above socks; footR normal, footL mirrored) */}
      {shoes && (
        <>
          <AccessoryBox
            item={shoes}
            x={anchors.footR.x}
            y={anchors.footR.y}
            s={s}
            zClass="z-20"
          />
          <AccessoryBox
            item={shoes}
            x={anchors.footL.x}
            y={anchors.footL.y}
            scaleX={-1}
            s={s}
            zClass="z-20"
          />
        </>
      )}

      {/* Layer 4 (z-30): 腳下道具 (衝浪板) */}
      {feetItem && (
        <AccessoryBox
          item={feetItem}
          x={feetMidX}
          y={feetMidY}
          s={s}
          zClass="z-30"
        />
      )}

      {/* Layer 5 (z-40): 身體 + 臉 */}
      <div className="absolute inset-0 z-40 pointer-events-none">
        <img
          src={persona.src}
          alt=""
          aria-hidden="true"
          className="block size-full max-w-none object-contain"
        />
      </div>

      {/* Layer 6 (z-50): 圍巾 */}
      {neck && (
        <AccessoryBox
          item={neck}
          x={neckMidX}
          y={anchors.neck.y}
          scaleX={neckScaleX}
          s={s}
          zClass="z-50"
        />
      )}

      {/* Layer 7 (z-60): 眼鏡 */}
      {eyes && (
        <AccessoryBox
          item={eyes}
          x={anchors.eyes.x}
          y={anchors.eyes.y}
          scaleX={eyesScale}
          scaleY={eyesScale}
          s={s}
          zClass="z-60"
        />
      )}

      {/* Layer 8 (z-70): 帽子 */}
      {hat && (
        <AccessoryBox
          item={hat}
          x={anchors.head.x}
          y={anchors.head.y}
          scaleX={hatScale}
          scaleY={hatScale}
          rotate={anchors.head.rotation}
          s={s}
          zClass="z-70"
        />
      )}

      {/* Layer 9 (z-80): 頭花 */}
      {flower && (
        <AccessoryBox
          item={flower}
          x={anchors.flower.x}
          y={anchors.flower.y}
          rotate={anchors.flower.rotation}
          s={s}
          zClass="z-80"
        />
      )}

      {arms.some((arm) => arm.inFront) && (
        <svg
          aria-hidden="true"
          viewBox="0 0 200 200"
          className="absolute inset-0 size-full overflow-visible pointer-events-none z-85"
        >
          {arms.filter((arm) => arm.inFront).map(renderArm)}
        </svg>
      )}

      {/* Layer 10 (z-90): 手持物 */}
      {handItem && (
        <AccessoryBox
          item={handItem}
          x={handCenterX}
          y={handCenterY}
          s={s}
          zClass="z-90"
        />
      )}

      {/* Layer 11 (z-100): 手 (握點圓點，疊在手持物上方) */}
      {renderArms && (
        <svg
          aria-hidden="true"
          viewBox="0 0 200 200"
          className="absolute inset-0 size-full overflow-visible pointer-events-none z-100"
        >
          {gripLeftPos && <circle cx={gripLeftPos.x} cy={gripLeftPos.y} r="4.2" fill="#111827" />}
          {gripRightPos && (
            <circle cx={gripRightPos.x} cy={gripRightPos.y} r="4.2" fill="#111827" />
          )}
        </svg>
      )}
    </div>
  );
}

export default Character;
