import vestSvg from '../../assets/wardrobe/vest.svg';
import sageShirtSvg from '../../assets/wardrobe/sage-shirt.svg';
import pantsSvg from '../../assets/wardrobe/pants.svg';
import hatSvg from '../../assets/wardrobe/hat.svg';
import cupSvg from '../../assets/wardrobe/cup.svg';
import auroraBubbleSvg from '../../assets/wardrobe/aurora-bubble.svg';
import bagSvg from '../../assets/wardrobe/bag.svg';
import topIndigoKnitVestSvg from '../../assets/personas/top-indigo-knit-vest.svg';

export const WARDROBE_CATEGORIES = [
  { id: 'all', label: '全部' },
  { id: 'top', label: '上衣' },
  { id: 'bottom', label: '下身' },
  { id: 'hat', label: '帽子' },
  { id: 'face', label: '臉部' },
  { id: 'handheld', label: '手持' },
  { id: 'background', label: '背景' },
];

export const CATALOG_ITEMS = [
  {
    id: 'indigo-knit-vest',
    name: '靛藍針織背心',
    category: 'top',
    price: 80,
    owned: true,
    tone: 'aurora',
    iconSrc: vestSvg,
    overlaySrc: topIndigoKnitVestSvg,
  },
  {
    id: 'sage-shirt',
    name: '鼠尾草上衣',
    category: 'top',
    price: 90,
    owned: true,
    tone: 'mint',
    iconSrc: sageShirtSvg,
  },
  {
    id: 'mist-pants',
    name: '霧藍長褲',
    category: 'bottom',
    price: 100,
    owned: true,
    tone: 'blue',
    iconSrc: pantsSvg,
  },
  {
    id: 'straw-hat',
    name: '午後小草帽',
    category: 'hat',
    price: 120,
    owned: true,
    tone: 'peach',
    iconSrc: hatSvg,
  },
  {
    id: 'round-glasses',
    name: '圓框眼鏡',
    category: 'face',
    price: 80,
    owned: true,
    tone: 'aurora',
    iconType: 'glasses',
  },
  {
    id: 'warm-mug',
    name: '暖暖馬克杯',
    category: 'handheld',
    price: 60,
    owned: true,
    tone: 'rose',
    iconSrc: cupSvg,
  },
  {
    id: 'aurora-bubble',
    name: '極光泡泡',
    category: 'background',
    price: 150,
    owned: false,
    tone: 'lavender',
    iconSrc: auroraBubbleSvg,
  },
  {
    id: 'daily-tote',
    name: '日常小提袋',
    category: 'handheld',
    price: 90,
    owned: false,
    tone: 'lavender',
    iconSrc: bagSvg,
  },
];
