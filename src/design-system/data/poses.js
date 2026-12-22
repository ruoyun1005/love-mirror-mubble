/**
 * 角色拿道具時的姿勢（座標皆為 0–200 畫布）。
 * left / right：以標準肩膀（48,110）/（152,110）為基準的手部位置，會依各角色肩膀調整。
 * step：腳步 [左腳dx, 左腳dy, 右腳dx, 右腳dy]。
 */
const HAND_POSES = {
  'camera-prop': { right: [176, 94] },
  palette: { left: [26, 124] },
  brush: { right: [176, 104] },
  'trekking-pole': { left: [28, 150], right: [174, 136], aboveGround: 50, step: [-6, 0, 6, -5] },
  basketball: { left: [28, 118], right: [170, 158], aboveGround: 30, step: [-6, 0, 6, -8] },
  mic: { left: [20, 70], right: [150, 128] },
  coffee: { right: [172, 138] },
  'tennis-racket': { left: [24, 128], right: [178, 96], step: [-5, 0, 5, 0] },
  // 雙手道具：center 為道具中心，top 為道具上緣（用來避開臉）
  guitar: { center: [81, 129], top: 108 },
  book: { center: [100, 150], top: 128 },
  bouquet: { center: [100, 150], top: 116 },
};

/** 指定角色的固定手部位置 */
const HAND_OVERRIDES = {
  peak: { 'trekking-pole': { left: [28, 150], right: [174, 136] } },
  flower: { mic: { left: [20, 70], right: [150, 128] } },
};

const SURF_HANDS = { left: [16, 90], right: [184, 86] };
const EXTRA_DROP = { star4: 14 };

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const toPoint = ([x, y]) => ({ x, y });

export function getPose({ characterId, anchors, handItem, shoes, feetItem }) {
  const pose = {
    shoulderL: { ...anchors.shoulderL },
    shoulderR: { ...anchors.shoulderR },
    hipL: { ...anchors.hipL },
    hipR: { ...anchors.hipR },
    footL: { ...anchors.footL },
    footR: { ...anchors.footR },
    handL: { x: anchors.shoulderL.x - 18, y: anchors.shoulderL.y + 36 },
    handR: { x: anchors.shoulderR.x + 18, y: anchors.shoulderR.y + 36 },
    itemCenter: null,
    bothHands: false,
  };
  const { shoulderL, shoulderR } = pose;

  if (feetItem) {
    pose.handL = toPoint(SURF_HANDS.left);
    pose.handR = toPoint(SURF_HANDS.right);
  }

  const handPose = handItem ? HAND_POSES[handItem.id] : null;

  if (handPose?.step && !feetItem) {
    const [lx, ly, rx, ry] = handPose.step;
    pose.footL = { x: pose.footL.x + lx, y: pose.footL.y + ly };
    pose.footR = { x: pose.footR.x + rx, y: pose.footR.y + ry };
  }

  if (handPose?.center) {
    const faceBottom = anchors.eyes.y + 20 * (anchors.eyes.scale ?? 1);
    const drop = Math.max(0, faceBottom - handPose.top, EXTRA_DROP[characterId] ?? 0);
    const midX = (shoulderL.x + shoulderR.x) / 2;
    const cx = handPose.center[0] + midX - 100;
    const cy = handPose.center[1] + drop;
    pose.bothHands = true;
    pose.itemCenter = { x: cx, y: cy };
    pose.handL = { x: cx + handItem.gripL[0], y: cy + handItem.gripL[1] };
    pose.handR = { x: cx + handItem.gripR[0], y: cy + handItem.gripR[1] };
  } else if (handPose) {
    const fixed = HAND_OVERRIDES[characterId]?.[handItem.id];
    if (fixed) {
      pose.handL = toPoint(fixed.left);
      pose.handR = toPoint(fixed.right);
    } else {
      if (handPose.left) {
        pose.handL = {
          x: clamp(handPose.left[0], shoulderL.x - 30, shoulderL.x - 14),
          y: handPose.left[1] + (shoulderL.y - 110) * 0.6,
        };
      }
      if (handPose.right) {
        const groundY = Math.max(pose.footL.y, pose.footR.y);
        pose.handR = {
          x: clamp(handPose.right[0], shoulderR.x + 14, shoulderR.x + 34),
          y: handPose.aboveGround
            ? Math.max(groundY - handPose.aboveGround, shoulderR.y - 10)
            : handPose.right[1] + (shoulderR.y - 110) * 0.6,
        };
      }
    }
    pose.itemCenter = handItem.mode === 'left' ? { ...pose.handL } : { ...pose.handR };
  }

  // 雨靴有直筒：腿要垂直進靴筒，否則會從旁邊穿出來
  if (shoes?.id === 'rain-boots') {
    pose.hipL.x = pose.footL.x + 1;
    pose.hipR.x = pose.footR.x - 1;
  }

  return pose;
}
