import cookieSvg from '../../assets/personas/01-cookie.svg';
import ladybugSvg from '../../assets/personas/02-ladybug.svg';
import starSvg from '../../assets/personas/03-star.svg';
import greenAppleSvg from '../../assets/personas/04-green-apple.svg';
import octopusSvg from '../../assets/personas/05-octopus.svg';
import cheeseWedgeSvg from '../../assets/personas/06-cheese-wedge.svg';
import bearSvg from '../../assets/personas/07-bear.svg';
import arrowSvg from '../../assets/personas/08-arrow.svg';
import squirrelSvg from '../../assets/personas/09-squirrel.svg';
import peachSvg from '../../assets/personas/10-peach.svg';
import cubeSvg from '../../assets/personas/11-cube.svg';
import sunSvg from '../../assets/personas/12-sun.svg';
import capybaraSvg from '../../assets/personas/13-capybara.svg';
import rocketSvg from '../../assets/personas/14-rocket.svg';
import avocadoSvg from '../../assets/personas/15-avocado.svg';
import crabSvg from '../../assets/personas/16-crab.svg';
import bluebirdSvg from '../../assets/personas/17-bluebird.svg';
import heartSvg from '../../assets/personas/18-heart.svg';
import crescentMoonSvg from '../../assets/personas/19-crescent-moon.svg';
import foxSvg from '../../assets/personas/20-fox.svg';
import indigoKnitVestSvg from '../../assets/personas/top-indigo-knit-vest.svg';

/**
 * Wardrobe overlay assets aligned to the shared 1:1 paper-doll canvas.
 */
export const WARDROBE_ITEMS = {
  'indigo-knit-vest': {
    id: 'indigo-knit-vest',
    name: '靛藍針織背心',
    layer: 'top',
    src: indigoKnitVestSvg,
  },
};

/**
 * All 20 Love Mirror Bubble personalities from Figma "00 設計系統 · Aurora & characters" (node 93:1167).
 * Updated to the new geometric shape characters (新版形狀角色) on a full 1:1 transparent canvas.
 */
export const PERSONAS = [
  {
    code: '01',
    id: 'cookie',
    shapeName: '拱門',
    name: '長期承諾型',
    src: cookieSvg,
    bodyInset: { inset: '0%' },
    tone: 'blue',
  },
  {
    code: '02',
    id: 'ladybug',
    shapeName: '交集圈',
    name: '忠誠共識型',
    src: ladybugSvg,
    bodyInset: { inset: '0%' },
    tone: 'rose',
  },
  {
    code: '03',
    id: 'star',
    shapeName: '雲團',
    name: '關係自主型',
    src: starSvg,
    bodyInset: { inset: '0%' },
    tone: 'blue',
  },
  {
    code: '04',
    id: 'green-apple',
    shapeName: '疊疊石',
    name: '共同成長型',
    src: greenAppleSvg,
    bodyInset: { inset: '0%' },
    tone: 'mint',
  },
  {
    code: '05',
    id: 'octopus',
    shapeName: '方方',
    name: '平等共決型',
    src: octopusSvg,
    bodyInset: { inset: '0%' },
    tone: 'mint',
  },
  {
    code: '06',
    id: 'cheese-wedge',
    shapeName: '對半圓',
    name: '能力分工型',
    src: cheeseWedgeSvg,
    bodyInset: { inset: '0%' },
    tone: 'peach',
  },
  {
    code: '07',
    id: 'bear',
    shapeName: '小屋',
    name: '傳統角色型',
    src: bearSvg,
    bodyInset: { inset: '0%' },
    tone: 'peach',
  },
  {
    code: '08',
    id: 'arrow',
    shapeName: '長條條',
    name: '個別發展型',
    src: arrowSvg,
    bodyInset: { inset: '0%' },
    tone: 'peach',
  },
  {
    code: '09',
    id: 'squirrel',
    shapeName: '盾盾',
    name: '安全保障型',
    src: squirrelSvg,
    bodyInset: { inset: '0%' },
    tone: 'blue',
  },
  {
    code: '10',
    id: 'peach',
    shapeName: '花瓣',
    name: '共享互助型',
    src: peachSvg,
    bodyInset: { inset: '0%' },
    tone: 'rose',
  },
  {
    code: '11',
    id: 'cube',
    shapeName: '三角',
    name: '財務自主型',
    src: cubeSvg,
    bodyInset: { inset: '0%' },
    tone: 'lavender',
  },
  {
    code: '12',
    id: 'sun',
    shapeName: '鑽石',
    name: '品質體驗型',
    src: sunSvg,
    bodyInset: { inset: '0%' },
    tone: 'rose',
  },
  {
    code: '13',
    id: 'capybara',
    shapeName: '串串',
    name: '家庭連結型',
    src: capybaraSvg,
    bodyInset: { inset: '0%' },
    tone: 'peach',
  },
  {
    code: '14',
    id: 'rocket',
    shapeName: '山尖',
    name: '生涯發展型',
    src: rocketSvg,
    bodyInset: { inset: '0%' },
    tone: 'blue',
  },
  {
    code: '15',
    id: 'avocado',
    shapeName: '鵝卵石',
    name: '自主生活型',
    src: avocadoSvg,
    bodyInset: { inset: '0%' },
    tone: 'lavender',
  },
  {
    code: '16',
    id: 'crab',
    shapeName: '扭扭',
    name: '彈性協調型',
    src: crabSvg,
    bodyInset: { inset: '0%' },
    tone: 'peach',
  },
  {
    code: '17',
    id: 'bluebird',
    shapeName: '圓點',
    name: '個人自主型',
    src: bluebirdSvg,
    bodyInset: { inset: '0%' },
    tone: 'lavender',
  },
  {
    code: '18',
    id: 'heart',
    shapeName: '愛心',
    name: '親密陪伴型',
    src: heartSvg,
    bodyInset: { inset: '0%' },
    tone: 'rose',
  },
  {
    code: '19',
    id: 'crescent-moon',
    shapeName: '扇貝',
    name: '隱私界線型',
    src: crescentMoonSvg,
    bodyInset: { inset: '0%' },
    tone: 'lavender',
  },
  {
    code: '20',
    id: 'fox',
    shapeName: '四角星',
    name: '共同探索型',
    src: foxSvg,
    bodyInset: { inset: '0%' },
    tone: 'mint',
  },
];

export const PERSONA_MAP = Object.fromEntries(PERSONAS.map((persona) => [persona.id, persona]));

export function getPersonaById(id) {
  return PERSONA_MAP[id] || PERSONAS[0];
}
