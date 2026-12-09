import beretSvg from '../../assets/accessories/beret.svg';
import crownSvg from '../../assets/accessories/crown.svg';
import capSvg from '../../assets/accessories/cap.svg';
import beanieSvg from '../../assets/accessories/beanie.svg';
import strawHatSvg from '../../assets/accessories/straw-hat.svg';
import daisySvg from '../../assets/accessories/daisy.svg';
import tulipSvg from '../../assets/accessories/tulip.svg';
import roundGlassesSvg from '../../assets/accessories/round-glasses.svg';
import sunglassesSvg from '../../assets/accessories/sunglasses.svg';
import heartGlassesSvg from '../../assets/accessories/heart-glasses.svg';
import stripedScarfSvg from '../../assets/accessories/striped-scarf.svg';
import knitScarfBandSvg from '../../assets/accessories/knit-scarf-band.svg';
import knitScarfRibSvg from '../../assets/accessories/knit-scarf-rib.svg';
import knitScarfTailSvg from '../../assets/accessories/knit-scarf-tail.svg';
import knitScarfFringeSvg from '../../assets/accessories/knit-scarf-fringe.svg';
import canvasShoesSvg from '../../assets/accessories/canvas-shoes.svg';
import rainBootsSvg from '../../assets/accessories/rain-boots.svg';
import sneakersSvg from '../../assets/accessories/sneakers.svg';
import stripedSocksSvg from '../../assets/accessories/striped-socks.svg';
import whiteSocksSvg from '../../assets/accessories/white-socks.svg';
import cameraPropSvg from '../../assets/accessories/camera-prop.svg';
import paletteSvg from '../../assets/accessories/palette.svg';
import brushSvg from '../../assets/accessories/brush.svg';
import trekkingPoleSvg from '../../assets/accessories/trekking-pole.svg';
import basketballSvg from '../../assets/accessories/basketball.svg';
import guitarSvg from '../../assets/accessories/guitar.svg';
import bookSvg from '../../assets/accessories/book.svg';
import micSvg from '../../assets/accessories/mic.svg';
import coffeeSvg from '../../assets/accessories/coffee.svg';
import tennisRacketSvg from '../../assets/accessories/tennis-racket.svg';
import tennisBallSvg from '../../assets/accessories/tennis-ball.svg';
import bouquetStemSvg from '../../assets/accessories/bouquet-stem.svg';
import bouquetWrapSvg from '../../assets/accessories/bouquet-wrap.svg';
import bouquetF1Svg from '../../assets/accessories/bouquet-f1.svg';
import bouquetF2Svg from '../../assets/accessories/bouquet-f2.svg';
import bouquetF3Svg from '../../assets/accessories/bouquet-f3.svg';
import bouquetF4Svg from '../../assets/accessories/bouquet-f4.svg';
import surfboardSvg from '../../assets/accessories/surfboard.svg';

export const WARDROBE_CATEGORIES = [
  '全部',
  '帽子',
  '頭花',
  '眼鏡',
  '圍巾',
  '鞋子',
  '襪子',
  '手持',
  '腳下',
];

/**
 * All 29 accessories from anchors.json & Figma 136:4331.
 * boxW / boxH are in 0–200 character canvas coordinates (= Figma 130px component size / 0.65).
 * Each accessory's centre (boxW/2, boxH/2) is its pivot (0, 0).
 */
export const CATALOG_ITEMS = [
  // 帽子 (slot: head)
  {
    id: 'beret',
    name: '貝雷帽',
    category: '帽子',
    slot: 'head',
    outfitKey: 'hat',
    refWidth: 60,
    price: 110,
    owned: false,
    src: beretSvg,
    boxW: 66,
    boxH: 70,
    inset: '4.29% 4.55% 45.71% 4.55%',
  },
  {
    id: 'crown',
    name: '小皇冠',
    category: '帽子',
    slot: 'head',
    outfitKey: 'hat',
    refWidth: 48,
    price: 160,
    owned: false,
    src: crownSvg,
    boxW: 54,
    boxH: 62,
    inset: '4.84% 5.56% 50% 5.56%',
  },
  {
    id: 'cap',
    name: '棒球帽',
    category: '帽子',
    slot: 'head',
    outfitKey: 'hat',
    refWidth: 52,
    price: 100,
    owned: false,
    src: capSvg,
    boxW: 90,
    boxH: 66,
    inset: '4.55% 3.34% 43.07% 23.35%',
  },
  {
    id: 'beanie',
    name: '毛帽',
    category: '帽子',
    slot: 'head',
    outfitKey: 'hat',
    refWidth: 54,
    price: 120,
    owned: false,
    src: beanieSvg,
    boxW: 60,
    boxH: 95,
    inset: '3.16% 5% 48.95% 5%',
  },
  {
    id: 'straw-hat',
    name: '草帽',
    category: '帽子',
    slot: 'head',
    outfitKey: 'hat',
    refWidth: 64,
    price: 80,
    owned: true,
    equippedByDefault: true,
    src: strawHatSvg,
    boxW: 86,
    boxH: 54,
    inset: '5.56% 3.49% 40.74% 3.49%',
  },

  // 頭花 (slot: flower)
  {
    id: 'daisy',
    name: '小雛菊',
    category: '頭花',
    slot: 'flower',
    outfitKey: 'flower',
    price: 60,
    owned: true,
    equippedByDefault: false,
    src: daisySvg,
    boxW: 37,
    boxH: 37,
    inset: '8.11%',
  },
  {
    id: 'tulip',
    name: '鬱金香',
    category: '頭花',
    slot: 'flower',
    outfitKey: 'flower',
    price: 70,
    owned: false,
    src: tulipSvg,
    boxW: 26,
    boxH: 58,
    inset: '5.17% 11.54% 50% 14.84%',
  },

  // 眼鏡 (slot: eyes)
  {
    id: 'round-glasses',
    name: '圓框眼鏡',
    category: '眼鏡',
    slot: 'eyes',
    outfitKey: 'eyes',
    price: 90,
    owned: true,
    equippedByDefault: true,
    src: roundGlassesSvg,
    boxW: 48,
    boxH: 26,
    inset: '11.54% 6.25%',
  },
  {
    id: 'sunglasses',
    name: '墨鏡',
    category: '眼鏡',
    slot: 'eyes',
    outfitKey: 'eyes',
    price: 150,
    owned: false,
    src: sunglassesSvg,
    boxW: 52,
    boxH: 20,
    inset: '15% 5.77%',
  },
  {
    id: 'heart-glasses',
    name: '愛心眼鏡',
    category: '眼鏡',
    slot: 'eyes',
    outfitKey: 'eyes',
    price: 130,
    owned: false,
    src: heartGlassesSvg,
    boxW: 48.8,
    boxH: 24,
    inset: '13.43% 6.16% 12.5% 6.16%',
  },

  // 圍巾 (slot: neck, art drawn 80 wide)
  {
    id: 'striped-scarf',
    name: '條紋圍巾',
    category: '圍巾',
    slot: 'neck',
    outfitKey: 'neck',
    price: 100,
    owned: true,
    equippedByDefault: false,
    src: stripedScarfSvg,
    boxW: 86,
    boxH: 86,
    inset: '43.02% 3.49% 3.49% 3.49%',
  },
  {
    id: 'knit-scarf',
    name: '針織圍巾',
    category: '圍巾',
    slot: 'neck',
    outfitKey: 'neck',
    price: 110,
    owned: false,
    src: knitScarfBandSvg,
    boxW: 86,
    boxH: 86,
    layers: [
      { src: knitScarfBandSvg, inset: '43.02% 3.49% 38.37% 3.49%' },
      { src: knitScarfRibSvg, inset: '43.02% 87.21% 43.02% 12.79%' },
      { src: knitScarfRibSvg, inset: '43.02% 73.26% 43.02% 26.74%' },
      { src: knitScarfRibSvg, inset: '43.02% 59.3% 43.02% 40.7%' },
      { src: knitScarfRibSvg, inset: '43.02% 45.35% 43.02% 54.65%' },
      { src: knitScarfRibSvg, inset: '43.02% 31.4% 43.02% 68.6%' },
      { src: knitScarfRibSvg, inset: '43.02% 17.44% 43.02% 82.56%' },
      { src: knitScarfTailSvg, inset: '54.65% 10.47% 10.47% 70.93%' },
      { src: knitScarfFringeSvg, inset: '89.53% 15.12% 3.49% 73.26%' },
    ],
  },

  // 鞋子 (slot: footR, mirrorForLeft: true)
  {
    id: 'canvas-shoes',
    name: '帆布鞋',
    category: '鞋子',
    slot: 'footR',
    outfitKey: 'shoes',
    mirrorForLeft: true,
    price: 110,
    owned: true,
    equippedByDefault: true,
    src: canvasShoesSvg,
    boxW: 36,
    boxH: 20,
    inset: '15% 8.33% 20% 16.41%',
  },
  {
    id: 'rain-boots',
    name: '雨靴',
    category: '鞋子',
    slot: 'footR',
    outfitKey: 'shoes',
    mirrorForLeft: true,
    price: 120,
    owned: false,
    src: rainBootsSvg,
    boxW: 38,
    boxH: 42,
    inset: '7.14% 7.89% 35.71% 28.95%',
  },
  {
    id: 'sneakers',
    name: '運動鞋',
    category: '鞋子',
    slot: 'footR',
    outfitKey: 'shoes',
    mirrorForLeft: true,
    price: 130,
    owned: false,
    src: sneakersSvg,
    boxW: 38,
    boxH: 22,
    inset: '13.64% 7.89% 22.73% 18.2%',
  },

  // 襪子 (slot: footR, mirrorForLeft: true)
  {
    id: 'striped-socks',
    name: '條紋襪',
    category: '襪子',
    slot: 'footR',
    outfitKey: 'socks',
    mirrorForLeft: true,
    price: 60,
    owned: false,
    src: stripedSocksSvg,
    boxW: 16,
    boxH: 50,
    inset: '6% 18.75% 58% 18.75%',
  },
  {
    id: 'white-socks',
    name: '白襪',
    category: '襪子',
    slot: 'footR',
    outfitKey: 'socks',
    mirrorForLeft: true,
    price: 50,
    owned: true,
    equippedByDefault: false,
    src: whiteSocksSvg,
    boxW: 16,
    boxH: 46,
    inset: '6.52% 18.75% 58.7% 18.75%',
  },

  // 手持 (slot: handR / handL / handL+handR)
  {
    id: 'camera-prop',
    name: '相機',
    category: '手持',
    slot: 'handR',
    outfitKey: 'hand',
    mode: 'right',
    gripR: [0, 0],
    gripL: [-26, 10],
    price: 130,
    owned: true,
    equippedByDefault: true,
    src: cameraPropSvg,
    boxW: 78,
    boxH: 50,
    inset: '6% 39.74% 24% 3.85%',
  },
  {
    id: 'palette',
    name: '調色盤',
    category: '手持',
    slot: 'handL',
    outfitKey: 'hand',
    mode: 'left',
    gripR: null,
    gripL: [0, 0],
    price: 100,
    owned: false,
    src: paletteSvg,
    boxW: 66.9,
    boxH: 78,
    inset: '3.85% 16.94% 33.88% 4.48%',
  },
  {
    id: 'brush',
    name: '畫筆',
    category: '手持',
    slot: 'handR',
    outfitKey: 'hand',
    mode: 'right',
    gripR: [0, 0],
    gripL: null,
    price: 70,
    owned: false,
    src: brushSvg,
    boxW: 27.8,
    boxH: 70.9,
    inset: '4.24% 10.82% 37.42% 35.03%',
    artRotate: 20,
  },
  {
    id: 'trekking-pole',
    name: '登山杖',
    category: '手持',
    slot: 'handR',
    outfitKey: 'hand',
    mode: 'right',
    gripR: [0, 0],
    gripL: null,
    price: 110,
    owned: false,
    src: trekkingPoleSvg,
    boxW: 38.4,
    boxH: 118.4,
    inset: '2.53% 7.8% 3.56% 18.26%',
    artRotate: 6,
  },
  {
    id: 'basketball',
    name: '籃球',
    category: '手持',
    slot: 'handR',
    outfitKey: 'hand',
    mode: 'right',
    gripR: [0, 0],
    gripL: null,
    price: 90,
    owned: false,
    src: basketballSvg,
    boxW: 46,
    boxH: 86,
    inset: '59.3% 6.52% 3.49% 23.91%',
  },
  {
    id: 'guitar',
    name: '吉他',
    category: '手持',
    slot: 'handL+handR',
    outfitKey: 'hand',
    mode: 'both',
    gripR: [35, 17],
    gripL: [-35, -17],
    price: 90,
    owned: false,
    src: guitarSvg,
    boxW: 142,
    boxH: 98,
    inset: '19.94% 2.11% 3.06% 11.32%',
  },
  {
    id: 'book',
    name: '書本',
    category: '手持',
    slot: 'handL+handR',
    outfitKey: 'hand',
    mode: 'both',
    gripR: [32, 0],
    gripL: [-32, 0],
    price: 80,
    owned: false,
    src: bookSvg,
    boxW: 74,
    boxH: 39.1,
    inset: '7.66% 4.06% 9.12% 4.06%',
  },
  {
    id: 'mic',
    name: '麥克風',
    category: '手持',
    slot: 'handR',
    outfitKey: 'hand',
    mode: 'right',
    gripR: [0, 0],
    gripL: null,
    price: 110,
    owned: false,
    src: micSvg,
    boxW: 42.8,
    boxH: 93,
    inset: '3.23% 6.99% 37.55% 10.85%',
    artRotate: -16,
  },
  {
    id: 'coffee',
    name: '咖啡',
    category: '手持',
    slot: 'handR',
    outfitKey: 'hand',
    mode: 'right',
    gripR: [0, 0],
    gripL: null,
    price: 70,
    owned: false,
    src: coffeeSvg,
    boxW: 38,
    boxH: 106,
    inset: '2.83% 7.89% 44.34% 7.89%',
  },
  {
    id: 'tennis-racket',
    name: '網球拍',
    category: '手持',
    slot: 'handR',
    outfitKey: 'hand',
    mode: 'right',
    gripR: [0, 0],
    gripL: null,
    price: 120,
    owned: false,
    src: tennisRacketSvg,
    boxW: 79.4,
    boxH: 116,
    layers: [
      { src: tennisRacketSvg, inset: '9.82% 3.78% 20.28% 12.59%', rotate: 30 },
      { src: tennisBallSvg, inset: '2.59% 76.43% 85.34% 5.95%' },
    ],
  },
  {
    id: 'bouquet',
    name: '花束',
    category: '手持',
    slot: 'handL+handR',
    outfitKey: 'hand',
    mode: 'both',
    gripR: [14, 0],
    gripL: [-14, 0],
    price: 100,
    owned: false,
    src: bouquetWrapSvg,
    boxW: 50.8,
    boxH: 67.6,
    layers: [
      { src: bouquetStemSvg, inset: '29.29% 38.19% 17.46% 38.19%' },
      { src: bouquetWrapSvg, inset: '50% 18.5% 14.5% 18.5%' },
      { src: bouquetF1Svg, inset: '10.95% 45.28% 52.37% 5.91%' },
      { src: bouquetF2Svg, inset: '4.44% 14.57% 64.79% 55.29%' },
      { src: bouquetF3Svg, inset: '10.06% 36.22% 69.23% 36.22%' },
      { src: bouquetF4Svg, inset: '15.98% 44.09% 75.15% 44.09%' },
    ],
  },

  // 腳下 (slot: footL+footR, drop: 5)
  {
    id: 'surfboard',
    name: '衝浪板',
    category: '腳下',
    slot: 'footL+footR',
    outfitKey: 'feetItem',
    drop: 5,
    price: 180,
    owned: false,
    src: surfboardSvg,
    boxW: 174,
    boxH: 26,
    inset: '11.54% 1.72%',
  },
];

export const ACCESSORY_MAP = Object.fromEntries(
  CATALOG_ITEMS.map((item) => [item.id, item]),
);

export const ACCESSORY_BY_NAME = Object.fromEntries(
  CATALOG_ITEMS.map((item) => [item.name, item]),
);

export function getAccessory(idOrName) {
  if (!idOrName) return null;
  return ACCESSORY_MAP[idOrName] || ACCESSORY_BY_NAME[idOrName] || null;
}
