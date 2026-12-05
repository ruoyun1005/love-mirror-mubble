/**
 * Love Mirror Bubble (戀愛魔鏡泡泡) Design Tokens (JS/JSX)
 * Mirrors Figma variables from "00 設計系統 · Aurora & characters" (node 65:275)
 */

export const colors = {
  // Core Brand & Surface
  canvas: '#F8F9FC',
  white: '#FFFFFF',
  primary: '#4F46E5',
  primaryHover: '#4338CA',
  primaryActive: '#3730A3',
  teal: '#0D9488',
  purple: '#7C3AED',
  red: '#E0526C',
  redHover: '#C83E58',

  // Text & Borders
  ink: '#111827',
  muted: '#4B5563',
  hint: '#6B7280',
  line: '#E5E7EB',
  backdrop: 'rgba(17, 24, 39, 0.24)',

  // Aurora Pastels
  aurora: '#EEF2FF',
  blue: '#E0F2FE',
  lavender: '#EDE9FE',
  mint: '#DCFCE7',
  peach: '#FFEDD5',
  rose: '#FCE7F3',
};

export const typography = {
  fontFamily: {
    sans: "'Noto Sans TC', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  lineHeight: {
    base: 1.45,
  },
  weight: {
    regular: 400,
    medium: 500,
    bold: 700,
  },
  scale: {
    display: { size: 32, weight: 700, lineHeight: 1.45 },
    h1: { size: 29, weight: 700, lineHeight: 1.45 },
    h2: { size: 24, weight: 700, lineHeight: 1.45 },
    sheetTitle: { size: 23, weight: 700, lineHeight: 1.45 },
    h3: { size: 18, weight: 700, lineHeight: 1.45 },
    bodyBold: { size: 15, weight: 700, lineHeight: 1.45 },
    body: { size: 15, weight: 400, lineHeight: 1.45 },
    subBold: { size: 13, weight: 700, lineHeight: 1.45 },
    sub: { size: 13, weight: 400, lineHeight: 1.45 },
    label: { size: 12, weight: 400, lineHeight: 1.45 },
    captionBold: { size: 11, weight: 700, lineHeight: 1.45 },
    caption: { size: 11, weight: 400, lineHeight: 1.45 },
    micro: { size: 10, weight: 400, lineHeight: 1.45 },
  },
};

export const spacing = {
  4: '4px',
  8: '8px',
  12: '12px',
  16: '16px',
  20: '20px',
  24: '24px',
  32: '32px',
  40: '40px',
};

export const layout = {
  deviceWidth: 402,
  deviceHeight: 874,
  safeAreaTop: 59,
  safeAreaBottom: 34,
  dockHeight: 70,
  buttonHeight: 52,
  inputHeight: 50,
  chipHeightMd: 36,
  chipHeightSm: 30,
};

export const radius = {
  sm: '10px',
  input: '16px',
  button: '18px',
  textarea: '20px',
  card: '24px',
  sheet: '32px',
  frame: '32px',
  device: '40px',
  pill: '100px',
};

export const shadows = {
  card: '0 4px 20px rgba(17, 24, 39, 0.04)',
  cardHover: '0 10px 28px rgba(79, 70, 229, 0.1)',
  dock: '0 6px 10px rgba(56, 56, 102, 0.09)',
  primary: '0 8px 20px rgba(79, 70, 229, 0.24)',
  float: '0 12px 32px rgba(79, 70, 229, 0.14)',
};

export const gradients = {
  aurora:
    'radial-gradient(circle at 18% 18%, rgba(237, 233, 254, 0.95) 0%, rgba(237, 233, 254, 0) 55%), radial-gradient(circle at 85% 22%, rgba(224, 242, 254, 0.9) 0%, rgba(224, 242, 254, 0) 55%), radial-gradient(circle at 55% 88%, rgba(252, 231, 243, 0.7) 0%, rgba(252, 231, 243, 0) 55%), #EEF2FF',
  brand: 'linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%)',
  glass: 'linear-gradient(180deg, rgba(255, 255, 255, 0.92) 0%, rgba(255, 255, 255, 0.8) 100%)',
  stageLavender: 'linear-gradient(180deg, #EDE9FE 0%, #EEF2FF 100%)',
  stageBlue: 'linear-gradient(180deg, #E0F2FE 0%, #EEF2FF 100%)',
  stagePeach: 'linear-gradient(180deg, #FFEDD5 0%, #FCE7F3 100%)',
  stageMint: 'linear-gradient(180deg, #DCFCE7 0%, #E0F2FE 100%)',
};

/**
 * Paper-doll 7-layer z-index order from Figma spec:
 * 背景 < 身體 < 下身 < 上衣 < 臉部 < 帽子 < 手持物品
 */
export const personaLayerOrder = [
  'background', // 背景
  'body',       // 身體
  'bottom',     // 下身
  'top',        // 上衣
  'face',       // 臉部
  'hat',        // 帽子
  'handheld',   // 手持物品
];

export const tokens = {
  colors,
  typography,
  spacing,
  layout,
  radius,
  shadows,
  gradients,
  personaLayerOrder,
};

export default tokens;
