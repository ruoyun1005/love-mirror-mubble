/**
 * @typedef {Object} CandidateOutfitItem
 * @property {string} slot - Character outfit slot key (hat | flower | eyes | neck | socks | shoes | hand | feetItem)
 * @property {string} itemId - Accessory ID from design-system/data/wardrobe.js
 */

/**
 * @typedef {Object} CandidateTag
 * @property {string} id
 * @property {string} label
 * @property {string} variant - Chip tone variant (rose | peach | lavender | mint | blue)
 * @property {string} [opener] - Default icebreaker opener placeholder / fallback
 */

/**
 * @typedef {Object} Candidate
 * @property {string} id
 * @property {string} name
 * @property {number | null} age
 * @property {string} city
 * @property {string} bio
 * @property {string} personaId - Persona ID from design-system/data/personas.js
 * @property {CandidateOutfitItem[]} outfit
 * @property {number} matchScore - 0 to 100
 * @property {string} categoryLabel
 * @property {string} stageTone
 * @property {string[]} categories
 * @property {CandidateTag[]} tags
 */

/** @type {Candidate[]} */
export const MOCK_RECOMMENDATIONS = [
  {
    id: 'ayang',
    name: '阿楊',
    age: 23,
    city: '台北市',
    bio: '喜歡一起散步，也珍惜各自發呆的時間。',
    personaId: 'ladybug',
    outfit: [
      { slot: 'hat', itemId: 'beret' },
      { slot: 'neck', itemId: 'knit-scarf' },
      { slot: 'hand', itemId: 'coffee' },
    ],
    matchScore: 94,
    categoryLabel: '親密關係與承諾',
    stageTone: 'rose-pink',
    categories: ['high-match', 'intimacy'],
    tags: [
      {
        id: 'loyalty',
        label: '忠誠共識型',
        variant: 'rose',
        opener: '我也覺得信任跟界線講清楚最安心～你最看重關係裡的哪種默契？',
      },
      {
        id: 'sharing',
        label: '共享互助型',
        variant: 'peach',
        opener: '喜歡兩個人互相照應的感覺！最近有沒有什麼想一起完成的小事？',
      },
      {
        id: 'privacy',
        label: '隱私界線型',
        variant: 'lavender',
        opener: '我也覺得相處保有各自空間很自在～ 你通常會怎麼安排一個人的週末？',
      },
    ],
  },
  {
    id: 'xiaomu',
    name: '小晴',
    age: 24,
    city: '新北市',
    bio: '週末喜歡找安靜的咖啡店看書，期待一起慢慢成長。',
    personaId: 'green-apple',
    outfit: [
      { slot: 'eyes', itemId: 'round-glasses' },
      { slot: 'flower', itemId: 'daisy' },
    ],
    matchScore: 91,
    categoryLabel: '生活與成長節奏',
    stageTone: 'mint',
    categories: ['high-match'],
    tags: [
      {
        id: 'growth',
        label: '共同成長型',
        variant: 'mint',
        opener: '看到你也重視一起成長！最近有沒有在學什麼有趣的新東西？',
      },
      {
        id: 'equality',
        label: '平等共決型',
        variant: 'lavender',
        opener: '很喜歡凡事都能好好商量的關係～你覺得最舒服的溝通方式是什麼？',
      },
      {
        id: 'quality',
        label: '品質體驗型',
        variant: 'peach',
        opener: '週末去安靜咖啡店看書聽起來超棒！你最近有推薦的口袋名單嗎？',
      },
    ],
  },
  {
    id: 'chenxi',
    name: '晨曦',
    age: 25,
    city: '台中市',
    bio: '相信真誠溝通勝過猜心，喜歡一起規劃小旅行。',
    personaId: 'cookie',
    outfit: [
      { slot: 'hat', itemId: 'straw-hat' },
      { slot: 'hand', itemId: 'camera-prop' },
    ],
    matchScore: 88,
    categoryLabel: '親密關係與承諾',
    stageTone: 'blue',
    categories: ['intimacy'],
    tags: [
      {
        id: 'commitment',
        label: '長期承諾型',
        variant: 'rose',
        opener: '我也比較喜歡穩定長久的相處！你理想中的兩人日常是什麼樣子？',
      },
      {
        id: 'loyalty',
        label: '忠誠共識型',
        variant: 'lavender',
        opener: '真誠溝通真的比猜心重要太多了～平常遇到分歧你會怎麼聊聊？',
      },
      {
        id: 'sharing',
        label: '共享互助型',
        variant: 'peach',
        opener: '我也超愛規劃小旅行！如果現在能去兩天一夜，你最想去哪裡？',
      },
    ],
  },
];
