import { ACCESSORY_MAP } from '../../design-system/data/wardrobe';
import {
  CURRENT_USER_ID,
  getMockQueryMode,
  getState,
  mockDelay,
  mutateState,
} from '../mock/mockBackend';

function buildOutfitMap(state, personaTagId) {
  const rows = state.equipped.filter(
    (e) => e.userId === CURRENT_USER_ID && e.personaTagId === personaTagId,
  );
  const map = {};
  for (const row of rows) {
    map[row.slot] = row.itemId;
  }
  return map;
}

/**
 * 取得目前使用者已擁有的配件 id 清單
 * @returns {Promise<string[]>}
 */
export async function listOwned() {
  // TODO: 之後改成呼叫資料庫（讀取 OWNS 表）
  await mockDelay(300, 500);

  if (getMockQueryMode() === 'error') {
    throw new Error('暫時無法載入已擁有的配件，請稍後再試。');
  }

  return getState()
    .owned.filter((o) => o.userId === CURRENT_USER_ID)
    .map((o) => o.itemId);
}

/**
 * 取得指定人格角色的目前穿搭
 * @param {string} personaTagId
 * @returns {Promise<Record<string, string>>}
 */
export async function getOutfit(personaTagId) {
  // TODO: 之後改成呼叫資料庫（讀取 EQUIPS 表）
  await mockDelay(300, 500);

  if (getMockQueryMode() === 'error') {
    throw new Error('暫時無法載入角色穿搭，請稍後再試。');
  }

  return buildOutfitMap(getState(), personaTagId);
}

/**
 * 幫指定人格角色穿戴配件（只能穿已擁有的配件，同部位會取代舊的）
 * @param {string} personaTagId
 * @param {string} slot
 * @param {string} itemId
 * @returns {Promise<Record<string, string>>}
 */
export async function equip(personaTagId, slot, itemId) {
  // TODO: 之後改成呼叫資料庫（寫入或覆蓋 EQUIPS 表）
  await mockDelay(300, 500);

  if (getMockQueryMode() === 'error') {
    throw new Error('穿戴配件失敗，請稍後再試。');
  }

  const catalogItem = ACCESSORY_MAP[itemId];
  if (!catalogItem) {
    throw new Error('找不到此配件。');
  }

  const state = getState();
  const isOwned = state.owned.some(
    (o) => o.userId === CURRENT_USER_ID && o.itemId === itemId,
  );
  if (!isOwned) {
    throw new Error('尚未擁有此配件，請先到造型商店兌換。');
  }

  const resolvedSlot = slot || catalogItem.outfitKey;

  mutateState((s) => {
    const filtered = s.equipped.filter(
      (e) =>
        !(
          e.userId === CURRENT_USER_ID &&
          e.personaTagId === personaTagId &&
          e.slot === resolvedSlot
        ),
    );
    return {
      ...s,
      activeWardrobeTagId: personaTagId,
      equipped: [
        ...filtered,
        {
          userId: CURRENT_USER_ID,
          personaTagId,
          slot: resolvedSlot,
          itemId,
        },
      ],
    };
  });

  return buildOutfitMap(getState(), personaTagId);
}

/**
 * 卸下指定人格角色某部位的配件
 * @param {string} personaTagId
 * @param {string} slot
 * @returns {Promise<Record<string, string>>}
 */
export async function unequip(personaTagId, slot) {
  // TODO: 之後改成呼叫資料庫（刪除 EQUIPS 表中該部位紀錄）
  await mockDelay(300, 500);

  if (getMockQueryMode() === 'error') {
    throw new Error('卸下配件失敗，請稍後再試。');
  }

  mutateState((s) => ({
    ...s,
    activeWardrobeTagId: personaTagId,
    equipped: s.equipped.filter(
      (e) =>
        !(
          e.userId === CURRENT_USER_ID &&
          e.personaTagId === personaTagId &&
          e.slot === slot
        ),
    ),
  }));

  return buildOutfitMap(getState(), personaTagId);
}

/**
 * 取得目前使用者最近一次在更衣室選擇的人格 tagId
 * @returns {Promise<string | null>}
 */
export async function getActivePersonaTagId() {
  // TODO: 之後改成呼叫資料庫（讀取 user 最後展示人格）
  await mockDelay(100, 200);
  return getState().activeWardrobeTagId || null;
}

/**
 * 記錄目前使用者在更衣室選擇的人格 tagId（讓「我的」頁同步顯示）
 * @param {string | null} personaTagId
 * @returns {Promise<string | null>}
 */
export async function setActivePersonaTagId(personaTagId) {
  // TODO: 之後改成呼叫資料庫（更新 user 最後展示人格）
  mutateState((s) => ({
    ...s,
    activeWardrobeTagId: personaTagId || null,
  }));
  return personaTagId || null;
}
