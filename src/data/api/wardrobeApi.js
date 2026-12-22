import * as supabaseWardrobe from '../../api/wardrobe';
import { ACCESSORY_MAP } from '../../design-system/data/wardrobe';
import { emitDataChange } from './syncBus';

/**
 * 取得目前使用者已擁有的配件代碼清單（讀取 Supabase owns 表）
 * @returns {Promise<string[]>}
 */
export async function listOwned() {
  const rows = await supabaseWardrobe.listOwned();
  return rows.map((o) => o.code);
}

/**
 * 取得指定人格角色的目前穿搭（讀取 Supabase equips 表）
 * @param {string} personaTagId - per_tag.code
 * @returns {Promise<Record<string, string>>}
 */
export async function getOutfit(personaTagId) {
  if (!personaTagId) return {};
  const rows = await supabaseWardrobe.getOutfit(personaTagId);
  const map = {};
  for (const row of rows) {
    if (row.slot && row.item_code) {
      map[row.slot] = row.item_code;
    }
  }
  return map;
}

/**
 * 幫指定人格角色穿戴配件（呼叫 Supabase equip_item RPC；同部位換裝直接覆蓋，不需先脫下）
 * @param {string} personaTagId
 * @param {string} slot
 * @param {string} itemId
 * @returns {Promise<Record<string, string>>}
 */
export async function equip(personaTagId, slot, itemId) {
  const catalogItem = ACCESSORY_MAP[itemId];
  const resolvedSlot = slot || catalogItem?.outfitKey;
  if (!resolvedSlot) {
    throw new Error('無法辨識配件穿戴部位。');
  }

  await supabaseWardrobe.equip(personaTagId, resolvedSlot, itemId);
  const nextOutfit = await getOutfit(personaTagId);
  emitDataChange('wardrobe');
  return nextOutfit;
}

/**
 * 卸下指定人格角色某部位的配件（刪除 Supabase equips 紀錄）
 * @param {string} personaTagId
 * @param {string} slot
 * @returns {Promise<Record<string, string>>}
 */
export async function unequip(personaTagId, slot) {
  await supabaseWardrobe.unequip(personaTagId, slot);
  const nextOutfit = await getOutfit(personaTagId);
  emitDataChange('wardrobe');
  return nextOutfit;
}
