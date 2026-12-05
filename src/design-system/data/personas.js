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
 * All 20 Love Mirror Bubble personalities from Figma "03 / 20 PERSONALITIES · 共用紙娃娃畫布" (node 65:275).
 * Each entry preserves the exact Figma body inset so layered wardrobe assets align cleanly on the 1:1 canvas.
 */
export const PERSONAS = [
  {
    code: '01',
    id: 'cookie',
    name: '長期承諾型',
    src: cookieSvg,
    bodyInset: { top: '20.66%', right: '15.5%', bottom: '20.66%', left: '15.5%' },
    tone: 'blue',
    defaultTop: indigoKnitVestSvg,
  },
  {
    code: '02',
    id: 'ladybug',
    name: '忠誠共識型',
    src: ladybugSvg,
    bodyInset: { top: '19.75%', right: '16.25%', bottom: '19.75%', left: '16.25%' },
    tone: 'rose',
  },
  {
    code: '03',
    id: 'star',
    name: '關係自主型',
    src: starSvg,
    bodyInset: { top: '19.75%', right: '14.5%', bottom: '19.75%', left: '14.5%' },
    tone: 'peach',
  },
  {
    code: '04',
    id: 'green-apple',
    name: '共同成長型',
    src: greenAppleSvg,
    bodyInset: { top: '18.77%', right: '15.5%', bottom: '18.77%', left: '15.5%' },
    tone: 'mint',
    defaultTop: indigoKnitVestSvg,
  },
  {
    code: '05',
    id: 'octopus',
    name: '平等共決型',
    src: octopusSvg,
    bodyInset: { top: '21%', right: '15%', bottom: '21%', left: '15%' },
    tone: 'lavender',
  },
  {
    code: '06',
    id: 'cheese-wedge',
    name: '能力分工型',
    src: cheeseWedgeSvg,
    bodyInset: { top: '22.1%', right: '15.75%', bottom: '22.1%', left: '15.75%' },
    tone: 'peach',
  },
  {
    code: '07',
    id: 'bear',
    name: '傳統角色型',
    src: bearSvg,
    bodyInset: { top: '20.25%', right: '15.5%', bottom: '20.25%', left: '15.5%' },
    tone: 'peach',
  },
  {
    code: '08',
    id: 'arrow',
    name: '個別發展型',
    src: arrowSvg,
    bodyInset: { top: '20%', right: '16.5%', bottom: '20%', left: '16.5%' },
    tone: 'lavender',
  },
  {
    code: '09',
    id: 'squirrel',
    name: '安全保障型',
    src: squirrelSvg,
    bodyInset: { top: '20.1%', right: '15.14%', bottom: '20.1%', left: '15.15%' },
    tone: 'peach',
  },
  {
    code: '10',
    id: 'peach',
    name: '共享互助型',
    src: peachSvg,
    bodyInset: { top: '19.41%', right: '15%', bottom: '19.41%', left: '15%' },
    tone: 'peach',
    defaultTop: indigoKnitVestSvg,
  },
  {
    code: '11',
    id: 'cube',
    name: '財務自主型',
    src: cubeSvg,
    bodyInset: { top: '22.25%', right: '15%', bottom: '22.25%', left: '15%' },
    tone: 'blue',
  },
  {
    code: '12',
    id: 'sun',
    name: '品質體驗型',
    src: sunSvg,
    bodyInset: { top: '18%', right: '13.5%', bottom: '18%', left: '13.5%' },
    tone: 'peach',
  },
  {
    code: '13',
    id: 'capybara',
    name: '家庭連結型',
    src: capybaraSvg,
    bodyInset: { top: '21%', right: '14.5%', bottom: '21%', left: '14.5%' },
    tone: 'peach',
  },
  {
    code: '14',
    id: 'rocket',
    name: '生涯發展型',
    src: rocketSvg,
    bodyInset: { top: '19.25%', right: '16.5%', bottom: '19.25%', left: '16.5%' },
    tone: 'blue',
  },
  {
    code: '15',
    id: 'avocado',
    name: '自主生活型',
    src: avocadoSvg,
    bodyInset: { top: '19.5%', right: '14.5%', bottom: '19.5%', left: '14.5%' },
    tone: 'mint',
  },
  {
    code: '16',
    id: 'crab',
    name: '彈性協調型',
    src: crabSvg,
    bodyInset: { top: '22.5%', right: '10.57%', bottom: '22.5%', left: '10.57%' },
    tone: 'rose',
  },
  {
    code: '17',
    id: 'bluebird',
    name: '個人自主型',
    src: bluebirdSvg,
    bodyInset: { top: '19.75%', right: '15%', bottom: '19.75%', left: '15%' },
    tone: 'blue',
  },
  {
    code: '18',
    id: 'heart',
    name: '親密陪伴型',
    src: heartSvg,
    bodyInset: { top: '22.03%', right: '14.5%', bottom: '22.03%', left: '14.5%' },
    tone: 'rose',
  },
  {
    code: '19',
    id: 'crescent-moon',
    name: '隱私界線型',
    src: crescentMoonSvg,
    bodyInset: { top: '19.69%', right: '19.23%', bottom: '19.69%', left: '19.23%' },
    tone: 'lavender',
  },
  {
    code: '20',
    id: 'fox',
    name: '共同探索型',
    src: foxSvg,
    bodyInset: { top: '19.47%', right: '15.5%', bottom: '19.47%', left: '15.5%' },
    tone: 'peach',
  },
];

export const PERSONA_MAP = Object.fromEntries(PERSONAS.map((persona) => [persona.id, persona]));

export function getPersonaById(id) {
  return PERSONA_MAP[id] || PERSONAS[0];
}
