import { ACCESSORY_MAP, CATALOG_ITEMS } from '../../design-system/data/wardrobe';
import {
  CURRENT_USER_ID,
  getMockQueryMode,
  getState,
  grantCoins,
  mockDelay,
  mutateState,
} from '../mock/mockBackend';

/**
 * 取得造型商店商品清單（合併 design-system 配件外觀／價格與後端擁有狀態）
 * @returns {Promise<Array<object & { owned: boolean }>>}
 */
export async function listShopItems() {
  // TODO: 之後改成呼叫資料庫（讀取 ITEM 與 OWNS 表）
  await mockDelay(300, 500);

  if (getMockQueryMode() === 'error') {
    throw new Error('暫時無法載入造型商店，請稍後再試。');
  }

  const ownedSet = new Set(
    getState()
      .owned.filter((o) => o.userId === CURRENT_USER_ID)
      .map((o) => o.itemId),
  );

  return CATALOG_ITEMS.map((item) => ({
    ...item,
    owned: ownedSet.has(item.id),
  }));
}

/**
 * 購買配件（金幣不足或已擁有會 throw Error；成功則扣金幣並加入 owned）
 * @param {string} itemId
 * @returns {Promise<{ itemId: string, coins: number, ownedIds: string[] }>}
 */
export async function buyItem(itemId) {
  // TODO: 之後改成呼叫資料庫（檢查餘額、扣減 user.coins、寫入 OWNS 表）
  await mockDelay(300, 600);

  if (getMockQueryMode() === 'error') {
    throw new Error('兌換失敗，請稍後再試。');
  }

  const item = ACCESSORY_MAP[itemId];
  if (!item) {
    throw new Error('找不到此商品。');
  }

  const state = getState();
  const me = state.users.find((u) => u.id === CURRENT_USER_ID);
  if (!me) {
    throw new Error('找不到目前登入的使用者資料。');
  }

  const alreadyOwned = state.owned.some(
    (o) => o.userId === CURRENT_USER_ID && o.itemId === itemId,
  );
  if (alreadyOwned) {
    throw new Error('你已經擁有這個配件了。');
  }

  if (me.coins < item.price) {
    throw new Error('泡泡幣不足，完成測驗或成就任務可以免費賺取喔！');
  }

  const now = new Date().toISOString();
  grantCoins(CURRENT_USER_ID, -item.price, `兌換 ${item.name}`, `purchase:${item.id}`);
  mutateState((s) => ({
    ...s,
    owned: [...s.owned, { userId: CURRENT_USER_ID, itemId, time: now }],
  }));

  const updated = getState();
  const updatedMe = updated.users.find((u) => u.id === CURRENT_USER_ID);
  const ownedIds = updated.owned
    .filter((o) => o.userId === CURRENT_USER_ID)
    .map((o) => o.itemId);

  return {
    itemId,
    coins: updatedMe?.coins ?? 0,
    ownedIds,
  };
}
