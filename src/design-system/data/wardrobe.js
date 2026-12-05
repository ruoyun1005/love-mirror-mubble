import strawHatSvg from '../../assets/wardrobe/straw-hat.svg';
import roundGlassesSvg from '../../assets/wardrobe/round-glasses.svg';
import stripedScarfSvg from '../../assets/wardrobe/striped-scarf.svg';
import canvasShoesSvg from '../../assets/wardrobe/canvas-shoes.svg';
import daisySvg from '../../assets/wardrobe/daisy.svg';
import cameraPropSvg from '../../assets/wardrobe/camera-prop.svg';
import beanieSvg from '../../assets/wardrobe/beanie.svg';
import sunglassesSvg from '../../assets/wardrobe/sunglasses.svg';
import guitarSvg from '../../assets/wardrobe/guitar.svg';

export const WARDROBE_CATEGORIES = ['全部', '帽子', '眼鏡', '圍巾', '鞋襪', '頭花', '手持'];

export const CATALOG_ITEMS = [
  {
    id: 'straw-hat',
    name: '草帽',
    category: '帽子',
    layer: 'hat',
    price: 80,
    owned: true,
    equippedByDefault: true,
    src: strawHatSvg,
  },
  {
    id: 'round-glasses',
    name: '圓框眼鏡',
    category: '眼鏡',
    layer: 'face',
    price: 90,
    owned: true,
    equippedByDefault: true,
    src: roundGlassesSvg,
  },
  {
    id: 'striped-scarf',
    name: '條紋圍巾',
    category: '圍巾',
    layer: 'top',
    price: 100,
    owned: false,
    inWardrobe: true,
    equippedByDefault: false,
    src: stripedScarfSvg,
  },
  {
    id: 'canvas-shoes',
    name: '帆布鞋',
    category: '鞋襪',
    layer: 'bottom',
    price: 110,
    owned: true,
    inWardrobe: true,
    equippedByDefault: true,
    src: canvasShoesSvg,
  },
  {
    id: 'daisy',
    name: '小雛菊',
    category: '頭花',
    layer: 'hat',
    price: 60,
    owned: false,
    inWardrobe: true,
    equippedByDefault: false,
    src: daisySvg,
  },
  {
    id: 'camera-prop',
    name: '相機',
    category: '手持',
    layer: 'handheld',
    price: 130,
    owned: true,
    inWardrobe: true,
    equippedByDefault: true,
    src: cameraPropSvg,
  },
  {
    id: 'beanie',
    name: '毛帽',
    category: '帽子',
    layer: 'hat',
    price: 120,
    owned: false,
    inShop: true,
    src: beanieSvg,
  },
  {
    id: 'sunglasses',
    name: '墨鏡',
    category: '眼鏡',
    layer: 'face',
    price: 150,
    owned: false,
    inShop: true,
    src: sunglassesSvg,
  },
  {
    id: 'guitar',
    name: '吉他',
    category: '手持',
    layer: 'handheld',
    price: 90,
    owned: false,
    inShop: true,
    src: guitarSvg,
  },
];
